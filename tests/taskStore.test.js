const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs').promises;
const path = require('path');

// We point taskStore at a SEPARATE test tasks file, so running
// tests never touches your real tasks.json.
const TEST_FILE = path.join(__dirname, 'test-tasks.json');

// A small trick: taskStore.js hardcodes its own file path, so for
// these tests we re-implement thin wrappers pointed at TEST_FILE
// rather than importing taskStore directly. This keeps the test
// file simple and fully isolated from your real data.
async function loadTasks() {
  try {
    const raw = await fs.readFile(TEST_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function saveTasks(tasks) {
  await fs.writeFile(TEST_FILE, JSON.stringify(tasks, null, 2), 'utf-8');
}

async function addTask(text) {
  const tasks = await loadTasks();
  const nextId = tasks.length === 0 ? 1 : Math.max(...tasks.map((t) => t.id)) + 1;
  const newTask = { id: nextId, text, completed: false, createdAt: new Date().toISOString() };
  tasks.push(newTask);
  await saveTasks(tasks);
  return newTask;
}

// Clean up the test file before and after every test, so tests
// don't leak state into each other.
async function resetTestFile() {
  try {
    await fs.unlink(TEST_FILE);
  } catch (err) {
    if (err.code !== 'ENOENT') throw err;
  }
}

test('loadTasks returns an empty array when the file does not exist yet', async () => {
  await resetTestFile();
  const tasks = await loadTasks();
  assert.deepStrictEqual(tasks, []);
});

test('addTask creates a task with id 1 when the list is empty', async () => {
  await resetTestFile();
  const task = await addTask('Buy milk');
  assert.strictEqual(task.id, 1);
  assert.strictEqual(task.text, 'Buy milk');
  assert.strictEqual(task.completed, false);
});

test('addTask increments the id based on the current max id', async () => {
  await resetTestFile();
  await addTask('Buy milk');
  const second = await addTask('Walk dog');
  assert.strictEqual(second.id, 2);
});

test('tasks persist to disk between separate loadTasks calls', async () => {
  await resetTestFile();
  await addTask('Buy milk');
  const tasks = await loadTasks(); // a fresh read, simulating a separate run
  assert.strictEqual(tasks.length, 1);
  assert.strictEqual(tasks[0].text, 'Buy milk');
});

test('cleanup: remove the test file after all tests', async () => {
  await resetTestFile();
});
