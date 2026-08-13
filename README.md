# CLI Task Tracker

A command-line task tracker written in strict TypeScript, using only Node core
modules at runtime (`fs/promises`, `path`, `process.argv`) — TypeScript itself
is a dev-only dependency, used purely to compile down to plain JavaScript.

## Setup

```
npm install
npm run build
```

## Usage

```
node dist/index.js add "Buy milk"
node dist/index.js list
node dist/index.js complete 1
node dist/index.js delete 1
```

Or, without a build step, run directly against the TypeScript source via `ts-node`:

```
npm run dev -- add "Buy milk"
npm run dev -- list
```

Tasks are persisted to `tasks.json` in the project root, and survive between
separate runs of the script.

## Commands

| Command | Example | Behavior |
|---|---|---|
| `add` | `node dist/index.js add "Buy milk"` | Creates a new task with an auto-incremented id, appends it, saves to disk. |
| `list` | `node dist/index.js list` | Prints all tasks with their id and completion status. |
| `complete` | `node dist/index.js complete 3` | Marks the task with that id as completed. Errors clearly if the id doesn't exist. |
| `delete` | `node dist/index.js delete 3` | Removes the task with that id. Errors clearly if the id doesn't exist. |

## Data shape

Defined once, in `src/types.ts`, and imported everywhere else:

```ts
export interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: string; // ISO date string, exactly as stored in tasks.json
}
```

```json
{ "id": 1, "text": "Buy milk", "completed": false, "createdAt": "2026-01-15T10:00:00.000Z" }
```

## Project structure

```
cli-task-tracker/
  package.json
  tsconfig.json
  src/
    types.ts           # the Task interface -- the single source of truth
    index.ts            # entry point: parses argv, dispatches to a command
    taskStore.ts         # all file I/O and task logic (loadTasks, saveTasks,
    │                     addTask, listTasks, completeTask, deleteTask)
    commands/
      add.ts
      list.ts
      complete.ts
      delete.ts
  tests/
    taskStore.test.js    # unchanged -- see MIGRATION_NOTES.md for why
  tasks.json              # created at runtime, gitignored
```

## Scripts

| Script | What it does |
|---|---|
| `npm run build` | Compiles `src/**/*.ts` to `dist/` via `tsc`. |
| `npm start` | Runs the compiled CLI (`node dist/index.js`). Requires `npm run build` first. |
| `npm run dev` | Runs the CLI straight from TypeScript source via `ts-node` -- no build step, good for quick iteration. |
| `npm test` | Runs the test suite with Node's built-in test runner. |

## Type checking

```
npx tsc --noEmit
```

Runs in strict mode (`strict: true` in `tsconfig.json`) with zero `any` in `src/`.
See `MIGRATION_NOTES.md` for the two version-specific tsconfig options this
required beyond a typical strict setup, and why each is there.

## Tests

```
npm test
```

Runs Node's built-in test runner against `tasks.json`-equivalent logic,
re-implemented inline in the test file against an isolated test file so your
real data is never touched. Unchanged from the pre-migration version — see
`MIGRATION_NOTES.md`.
