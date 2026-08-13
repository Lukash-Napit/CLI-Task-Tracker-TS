#!/usr/bin/env node
// ============================================================
// index.ts
// The entry point. Reads what the user typed on the command
// line and dispatches to the right command file.
// ============================================================

/// <reference types="node" />

import { runAdd } from './commands/add';
import { runList } from './commands/list';
import { runComplete } from './commands/complete';
import { runDelete } from './commands/delete';

// process.argv[0] is the path to the "node" binary itself.
// process.argv[1] is the path to this script (index.js).
// The user's ACTUAL typed arguments start at index 2 -- so we
// slice those first two off.
const args: string[] = process.argv.slice(2);
const command: string = args[0];   // e.g. "add"
const rest: string[] = args.slice(1); // e.g. ["Buy", "milk"]

async function main(): Promise<void> {
  switch (command) {
    case 'add':
      await runAdd(rest);
      break;
    case 'list':
      await runList(rest);
      break;
    case 'complete':
      await runComplete(rest);
      break;
    case 'delete':
      await runDelete(rest);
      break;
    default:
      // No command at all, or a command we don't recognize.
      console.error('Usage: node index.js <command> [arguments]');
      console.error('Commands: add "<text>" | list | complete <id> | delete <id>');
      process.exitCode = 1;
  }
}

// Top-level catch: if anything above throws (e.g. corrupted
// tasks.json), print a clean message instead of a raw stack
// trace, and exit with a non-zero code.
//
// `err` is typed `unknown` here on purpose (not left implicit) --
// a rejected Promise can reject with literally anything, so we
// can't assume it's an Error until we check.
main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  console.error('Error:', message);
  process.exitCode = 1;
});
