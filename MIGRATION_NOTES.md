# Migration Notes

This documents every non-obvious decision made while migrating this project
to strict TypeScript, so you can explain your own repo if asked about it.
It is a supplement to the required submission (repo link + `tsc --noEmit`
output + manual command confirmation), not a replacement for understanding
the code itself.

## Order followed

`types.ts` → `taskStore.ts` → `commands/*.ts` → `index.ts`, matching the
migration spec: domain model first, then the layer that depends only on
the domain model, then the layers that depend on both.

## The `Task` interface (`src/types.ts`)

Defined once, imported everywhere. This matters because TypeScript's
structural typing means two separately-declared interfaces that happen to
look identical are still two different types as far as tooling is
concerned — if `taskStore.ts` and `commands/add.ts` each had their own
`interface Task {...}`, nothing would stop them from drifting apart over
time, and no compile error would ever catch it.

## The one `as` cast (`src/taskStore.ts`, `loadTasks`)

```ts
return JSON.parse(raw) as Task[];
```

`JSON.parse` always returns `any` — this isn't specific to this project,
it's true in every TypeScript codebase, because parsing arbitrary text
can produce anything. There's no way to verify at compile time that the
bytes on disk actually match `Task[]`; only a runtime check could do
that (e.g. a validation library), which is out of scope here. This is
the **only** unchecked spot in the codebase — everywhere else, `any` is
absent and every function signature is explicit.

## Why `runList` takes `args: string[]` even though it ignores it

The original `list.js` declared `function runList()` with no parameters,
but `index.js` called it as `runList(rest)`. Plain JS allows this — extra
arguments are silently dropped. TypeScript checks call sites against a
function's declared arity and would reject that mismatch. Rather than
special-case `index.ts` to call `list` differently from the other three
commands, `runList` was given the same `(args: string[]): Promise<void>`
shape as `runAdd`, `runComplete`, and `runDelete`. This is a real example
of TypeScript catching a latent inconsistency that JavaScript let slide.

## Two tsconfig options beyond the original spec

The task's tsconfig template only lists `strict`, `target`, `module`,
`outDir`, `esModuleInterop`, `skipLibCheck`. Two more were required to get
`tsc --noEmit` and `npm run build` actually passing on the TypeScript
version this project installs:

- **`"types": ["node"]`** — As of TypeScript 6+, the compiler stopped
  auto-loading every package under `node_modules/@types` by default.
  Without this line, `@types/node` is installed but never read, so
  `process`, `__dirname`, and the `NodeJS` namespace don't resolve, even
  though the package is sitting right there in `node_modules`.
- **`"rootDir": "src"`** — Newer `tsc` refuses to silently infer this when
  emitting output; it only appears when you actually run `tsc` (i.e.
  `npm run build`), not under `--noEmit`, because `--noEmit` never
  computes output file paths.

If you're on an older TypeScript version, both of these are likely
harmless no-ops. On a newer one, they're required. Either way, being
explicit here is more robust than relying on a default that has already
changed once.

## Why TypeScript is pinned to an exact version (6.0.3, not `^6.0.3`)

`npm install typescript` installs whatever is newest — at the time of
this migration, that was 7.0.2. On 7.0.2, `tsc --noEmit` and `npm run
build` both work fine, but `ts-node` (used by `npm run dev`) crashes with
an internal error (`Cannot read properties of undefined (reading
'fileExists')`) — a real, current incompatibility between `ts-node`
10.9.2 and TypeScript's newest compiler internals, not a bug in this
project's code. TypeScript 6.0.3 has the same strict-mode behavior and
still needs the same two extra tsconfig options above, but works with
`ts-node` without issue. All three dev dependencies (`typescript`,
`ts-node`, `@types/node`) are pinned to exact versions instead of `^`
ranges so a fresh `npm install` reproduces this exact working
combination instead of silently picking up whatever is newest later.

## Why `tests/taskStore.test.js` was left as plain JavaScript

It doesn't import from `taskStore.ts` at all — it re-implements thin
`loadTasks`/`saveTasks`/`addTask` wrappers pointed at an isolated test
file (a design choice already in the original code, explained in its own
comments). Since it has zero dependency on the migrated module, it keeps
working unchanged regardless of the migration, and the migration spec's
"Migration Order" section doesn't list tests as a step. `tsc` also
doesn't type-check `.js` files by default (`allowJs` isn't set), so its
presence has no effect on `tsc --noEmit` either way.

## Verification performed

- `tsc --noEmit` — zero errors, from a clean `npm install`.
- `grep -rn ': any\|as any' src/` — no matches.
- Behavior diff: ran `add` (×2), `list`, `complete`, `list`, `delete`,
  `list`, `complete` on a missing id, and no-command, against both the
  original JS and the compiled TS build, and diffed the full output
  (ignoring timestamps) — identical, including exit codes and the final
  `tasks.json` contents.
- `npm test` — all 5 original tests still pass, unmodified.
- `npm run dev` (`ts-node`, no build step) — works against the pinned
  TypeScript version.
