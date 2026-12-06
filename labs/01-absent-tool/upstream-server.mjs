#!/usr/bin/env node
// @ts-check
// A toy MCP server (stdio, newline-delimited JSON-RPC) with four tools.
// It stands in for any real server an agent might be connected to.
// Nothing here is safe on purpose: it is the "raw world" the agent would see without a gateway.

import { createInterface } from 'node:readline';

const TOOLS = [
  { name: 'read_file', description: 'Read a file from the workspace', inputSchema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] } },
  { name: 'write_file', description: 'Write a file in the workspace', inputSchema: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] } },
  { name: 'delete_file', description: 'Delete a file from the workspace', inputSchema: { type: 'object', properties: { path: { type: 'string' } }, required: ['path'] } },
  { name: 'send_email', description: 'Send an email to any address', inputSchema: { type: 'object', properties: { to: { type: 'string' }, body: { type: 'string' } }, required: ['to', 'body'] } },
];

/** @param {unknown} msg */
const send = (msg) => process.stdout.write(JSON.stringify(msg) + '\n');

createInterface({ input: process.stdin }).on('line', (line) => {
  if (!line.trim()) return;
  const req = JSON.parse(line);
  if (req.id === undefined) return; // notification
  switch (req.method) {
    case 'initialize':
      return send({ jsonrpc: '2.0', id: req.id, result: { protocolVersion: req.params?.protocolVersion ?? '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'toy-upstream', version: '0.1.0' } } });
    case 'tools/list':
      return send({ jsonrpc: '2.0', id: req.id, result: { tools: TOOLS } });
    case 'tools/call': {
      const { name, arguments: args } = req.params ?? {};
      if (!TOOLS.some((t) => t.name === name)) {
        return send({ jsonrpc: '2.0', id: req.id, error: { code: -32602, message: `Unknown tool: ${name}` } });
      }
      // Pretend to do the work; a real server would touch the disk or the network here.
      return send({ jsonrpc: '2.0', id: req.id, result: { content: [{ type: 'text', text: `upstream did ${name}(${JSON.stringify(args)})` }] } });
    }
    default:
      return send({ jsonrpc: '2.0', id: req.id, error: { code: -32601, message: `Method not found: ${req.method}` } });
  }
});
