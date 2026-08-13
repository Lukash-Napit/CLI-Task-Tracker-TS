// ============================================================
// commands/complete.ts
// Handles: node index.js complete 3
// ============================================================

import { completeTask } from '../taskStore';

export async function runComplete(args: string[]): Promise<void> {
  const id = Number(args[0]);

  if (!args[0] || Number.isNaN(id)) {
    console.error('Usage: node index.js complete <id>');
    process.exitCode = 1;
    return;
  }

  const task = await completeTask(id);

  if (!task) {
    console.error(`Task with id ${id} not found.`);
    process.exitCode = 1;
    return;
  }

  console.log(`Completed task [${task.id}]: ${task.text}`);
}
