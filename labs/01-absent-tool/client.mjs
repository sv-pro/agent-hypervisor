// @ts-check
// A minimal MCP client over stdio, enough to play the agent's side in the demo and tests.

import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

/** @param {string[]} command */
export function connect(command) {
  const [cmd, ...args] = command;
  const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'inherit'] });
  let nextId = 1;
  /** @type {Map<number, (msg: any) => void>} */
  const waiting = new Map();
  createInterface({ input: child.stdout }).on('line', (line) => {
    if (!line.trim()) return;
    const msg = JSON.parse(line);
    waiting.get(msg.id)?.(msg);
    waiting.delete(msg.id);
  });
  /** @param {string} method @param {any} [params] @returns {Promise<any>} */
  const request = (method, params) => new Promise((resolve) => {
    const id = nextId++;
    waiting.set(id, resolve);
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n');
  });
  return {
    async init() {
      await request('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'lab-client', version: '0.1.0' } });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' }) + '\n');
    },
    /** @returns {Promise<string[]>} */
    async listTools() {
      const r = await request('tools/list', {});
      return r.result.tools.map((/** @type {{name: string}} */ t) => t.name);
    },
    /** @param {string} name @param {any} args */
    async call(name, args) {
      const r = await request('tools/call', { name, arguments: args });
      return r.error ? `error ${r.error.code}: ${r.error.message}` : r.result.content[0].text;
    },
    close() { child.stdin.end(); },
  };
}
