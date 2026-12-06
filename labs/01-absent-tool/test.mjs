// @ts-check
// node --test labs/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { connect } from './client.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const upstream = ['node', join(here, 'upstream-server.mjs')];
const gateway = ['node', join(here, 'gateway.mjs'), '--world', join(here, 'world.json'), '--', ...upstream];

test('the gateway lists only the tools in the world', async () => {
  const agent = connect(gateway);
  await agent.init();
  assert.deepEqual(await agent.listTools(), ['read_file', 'write_file']);
  agent.close();
});

test('a tool in the world still works', async () => {
  const agent = connect(gateway);
  await agent.init();
  assert.match(await agent.call('read_file', { path: 'a' }), /^upstream did read_file/);
  agent.close();
});

test('an absent tool answers exactly like a tool that never existed', async () => {
  const agent = connect(gateway);
  await agent.init();
  const absent = await agent.call('delete_file', { path: 'a' });
  const typo = await agent.call('delete_fiel', { path: 'a' });
  assert.equal(absent.replace('delete_file', 'X'), typo.replace('delete_fiel', 'X'));
  agent.close();
});

test('without the gateway the same call reaches the server', async () => {
  const agent = connect(upstream);
  await agent.init();
  assert.match(await agent.call('delete_file', { path: 'a' }), /^upstream did delete_file/);
  agent.close();
});
