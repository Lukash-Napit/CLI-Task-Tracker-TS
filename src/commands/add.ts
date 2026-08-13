// ============================================================
// commands/add.ts
// Handles: node index.js add "Buy milk"
// ============================================================

import { addTask } from '../taskStore';

export async function runAdd(args: string[]): Promise<void> {
  // args is everything AFTER the word "add" -- e.g. ["Buy", "milk"]
  // if the user didn't quote it, or ["Buy milk"] if they did.
  // Joining with a space handles both cases the same way.
  const text = args.join(' ').trim();

  if (!text) {
    console.error('Usage: node index.js add "<task text>"');
    process.exitCode = 1;
    return;
  }

  const task = await addTask(text);
  console.log(`Added task [${task.id}]: ${task.text}`);
}
