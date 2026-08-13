import { listTasks } from '../taskStore';

export async function runList(args: string[]): Promise<void> {
  const tasks = await listTasks();

  if (tasks.length === 0) {
    console.log('No tasks yet.');
    return;
  }

  tasks.forEach((task) => {
    // [ ] for pending, [x] for completed -- a quick visual scan.
    const box = task.completed ? '[x]' : '[ ]';
    console.log(`[${task.id}] ${box} ${task.text}`);
  });
}
