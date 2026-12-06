# CLAUDE.md

Agent Hypervisor is a series of small labs. Each lab lives in `labs/NN-name/` and has a
README (the claim, how to run, what it shows and what it does not), a `demo.mjs`, and a
`test.mjs`.

Rules:

- Node.js 20+, plain JavaScript ES modules with `// @ts-check` and JSDoc types. No build step
  and no runtime dependencies unless a lab cannot exist without one.
- No model on the decision path. Enforcement is deterministic code.
- A lab must run with `node demo.mjs` from its folder and pass `npm test` from the root.
- Shared code moves out of the labs only after it repeats in two or three of them.
- Do not link to other projects of the author from public files unless asked.
- The Python prototype is on the `python-legacy` branch; do not port it wholesale.
