#!/usr/bin/env node
// @ts-check
// World gateway: an MCP proxy that shows the agent only the tools its world contains.
//
//   node gateway.mjs --world world.json -- <upstream command...>
//
// A tool outside the world is not "denied". It is absent: missing from tools/list,
// and a call to it gets exactly the answer a misspelled tool name gets.
// The agent learns nothing it could argue with or route around.

import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createInterface } from 'node:readline';
import { pathToFileURL } from 'node:url';

/**
 * @typedef {{ name: string, tools: string[] }} World
 * @typedef {{ jsonrpc: '2.0', id?: number | string, method?: string, params?: any, result?: any, error?: any }} Message
 */

/** @param {World} world @param {string} name */
export const inWorld = (world, name) => world.tools.includes(name);

/** The error for a tool the agent cannot see. Same shape as for a tool that never existed. */
export const unknownTool = (/** @type {Message['id']} */ id, /** @type {string} */ name) => ({
  jsonrpc: '2.0', id, error: { code: -32602, message: `Unknown tool: ${name}` },
});

/**
 * Start the gateway between the given client streams and an upstream command.
 * @param {{ world: World, upstream: string[], input?: NodeJS.ReadableStream, output?: NodeJS.WritableStream }} opts
 */
export function startGateway({ world, upstream, input = process.stdin, output = process.stdout }) {
  const [cmd, ...args] = upstream;
  const child = spawn(cmd, args, { stdio: ['pipe', 'pipe', 'inherit'] });
  /** @type {Map<Message['id'], string>} ids of requests whose answers we must rewrite */
  const pending = new Map();
  const toClient = (/** @type {Message} */ m) => output.write(JSON.stringify(m) + '\n');
  const toUpstream = (/** @type {Message} */ m) => child.stdin.write(JSON.stringify(m) + '\n');

  createInterface({ input }).on('line', (line) => {
    if (!line.trim()) return;
    /** @type {Message} */
    const msg = JSON.parse(line);
    if (msg.method === 'tools/call' && !inWorld(world, msg.params?.name)) {
      return toClient(unknownTool(msg.id, msg.params?.name)); // never reaches upstream
    }
    if (msg.method === 'tools/list' && msg.id !== undefined) pending.set(msg.id, 'tools/list');
    toUpstream(msg);
  });

  createInterface({ input: child.stdout }).on('line', (line) => {
    if (!line.trim()) return;
    /** @type {Message} */
    const msg = JSON.parse(line);
    if (pending.get(msg.id) === 'tools/list' && msg.result?.tools) {
      pending.delete(msg.id);
      msg.result.tools = msg.result.tools.filter((/** @type {{name: string}} */ t) => inWorld(world, t.name));
    }
    toClient(msg);
  });

  input.on('end', () => child.stdin.end());
  return child;
}

// CLI entry
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  const sep = argv.indexOf('--');
  const worldPath = argv[argv.indexOf('--world') + 1];
  if (sep < 0 || !worldPath) {
    console.error('usage: node gateway.mjs --world world.json -- <upstream command...>');
    process.exit(2);
  }
  startGateway({ world: JSON.parse(readFileSync(worldPath, 'utf8')), upstream: argv.slice(sep + 1) });
}
