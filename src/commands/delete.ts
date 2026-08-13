// ============================================================
// commands/delete.ts
// Handles: node index.js delete 3
// ============================================================

import { deleteTask } from '../taskStore';

export async function runDelete(args: string[]): Promise<void> {
  const id = Number(args[0]);

  if (!args[0] || Number.isNaN(id)) {
    console.error('Usage: node index.js delete <id>');
    process.exitCode = 1;
    return;
  }

  const removed = await deleteTask(id);

  if (!removed) {
    console.error(`Task with id ${id} not found.`);
    process.exitCode = 1;
    return;
  }

  console.log(`Deleted task [${removed.id}]: ${removed.text}`);
}
