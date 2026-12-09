# Agent Hypervisor

> **Moved.** The labs now live in [missionbound-labs/labs](https://github.com/missionbound-labs/labs).
> This repository is archived and kept read-only. Start with
> [Lab 01](https://github.com/missionbound-labs/labs/tree/main/labs/01-absent-tool): give its
> agent prompt to your coding agent and it does the rest.

> We do not make agents safe. We make the world they live in safe.

An AI agent can only misuse what exists in its world. Most guardrails try to catch a bad
action after the agent has chosen it: a filter, a classifier, a "denied" message. This
project takes the other road. It decides what the agent's world contains *before* the agent
acts, and enforces that with plain, deterministic code. No model sits on the decision path.

The ask is not "is this action forbidden?" but "does this action exist here?"

## Labs

Each lab is one small experiment: a claim, the code that tests it, and a way to run it on
your own machine in a minute. Node.js only, no install step, no API keys.

| # | Lab | The claim |
|---|---|---|
| 01 | [A tool that is absent cannot be called](labs/01-absent-tool/) | An MCP gateway that removes tools from the agent's world gives it nothing to argue with, unlike a deny rule |

```bash
git clone https://github.com/sv-pro/agent-hypervisor
cd agent-hypervisor/labs/01-absent-tool
node demo.mjs
```

Run every lab's tests: `npm test` (or `node --test labs/*/test.mjs`).

Requirements: Node.js 20 or newer. The labs are plain JavaScript with `// @ts-check`, so an
editor type-checks them without a build step.

## How the code grows

Labs come first. When the same piece shows up in two or three labs, it moves into a shared
module, and the labs import it from there. Nothing is built ahead of a lab that needs it.

## Earlier version

Until December 2026 this repository held a Python research prototype (world manifests,
taint tracking, a provenance firewall, an AgentDojo integration). It is kept, unchanged, on
the [`python-legacy`](https://github.com/sv-pro/agent-hypervisor/tree/python-legacy) branch.

## License

MIT
