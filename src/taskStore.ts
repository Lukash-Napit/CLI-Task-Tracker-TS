import * as fs from 'fs/promises';
import * as path from 'path';
import { Task } from './types';

// path.join builds a correct file path no matter which OS this
// script runs on (Windows uses "\", Mac/Linux use "/" -- path.join
// picks the right one for you, string concatenation does not).
const TASKS_FILE = path.join(__dirname, '..', 'tasks.json');

// Read all tasks from disk 

export async function loadTasks(): Promise<Task[]> {
  let raw: string;

  try {
    raw = await fs.readFile(TASKS_FILE, 'utf-8');
  } catch (err) {
    // In strict mode, a caught error's type is `unknown`, not `any` --
    // TypeScript won't let us touch `.code` on it until we narrow it.
    // NodeJS.ErrnoException (from @types/node) is the real shape of
    // errors fs throws, so this cast is accurate, not a workaround.
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') {
      // ENOENT = "Error, NO ENTry" = the file doesn't exist.
      // This is EXPECTED on the very first run -- not a real error.
      return [];
    }
    // Any other read error (e.g. permissions) is NOT expected --
    // let it bubble up so we don't silently hide a real problem.
    throw err;
  }

  try {
 
    return JSON.parse(raw) as Task[];
  } catch (err) {
    // The file exists but isn't valid JSON -- this IS a real error
    // (corruption), and we deliberately do NOT overwrite the file
    // automatically, so no data is silently destroyed.
    throw new Error(
      `tasks.json exists but contains invalid JSON. It was not modified. (${(err as Error).message})`
    );
  }
}

// Write the full task list back to disk 

export async function saveTasks(tasks: Task[]): Promise<void> {
  // null, 2 -> pretty-print with 2-space indentation, so the file
  // stays human-readable if you ever open it directly.
  const json = JSON.stringify(tasks, null, 2);
  await fs.writeFile(TASKS_FILE, json, 'utf-8');
}

// Add a new task 

export async function addTask(text: string): Promise<Task> {
  const tasks = await loadTasks();

  // Incrementing id: one more than the current highest id, or 1
  // if the list is empty. Easier for a human to type on the
  // command line than a timestamp or random string.
  const nextId = tasks.length === 0 ? 1 : Math.max(...tasks.map((t) => t.id)) + 1;

  const newTask: Task = {
    id: nextId,
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  tasks.push(newTask);
  await saveTasks(tasks);
  return newTask;
}

// List all tasks (just reads, no mutation) 

export async function listTasks(): Promise<Task[]> {
  return loadTasks();
}

// Mark a task as completed 

export async function completeTask(id: number): Promise<Task | null> {
  const tasks = await loadTasks();
  const task = tasks.find((t) => t.id === id);

  if (!task) {
    return null; // caller (commands/complete.ts) turns this into a user-facing message
  }

  task.completed = true;
  await saveTasks(tasks);
  return task;
}

// Delete a task

export async function deleteTask(id: number): Promise<Task | null> {
  const tasks = await loadTasks();
  const index = tasks.findIndex((t) => t.id === id);

  if (index === -1) {
    return null; // not found -- caller decides how to report it
  }

  const [removed] = tasks.splice(index, 1);
  await saveTasks(tasks);
  return removed;
}
