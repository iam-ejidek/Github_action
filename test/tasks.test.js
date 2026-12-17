import test from "node:test";
import assert from "node:assert/strict";
import { createTask, filterTasks, toggleTask } from "../src/tasks.js";

test("createTask trims its title and starts incomplete", () => {
  assert.deepEqual(createTask("  Learn Actions  ", "task-1"), {
    id: "task-1",
    title: "Learn Actions",
    completed: false,
  });
});

test("createTask rejects a blank title", () => {
  assert.throws(() => createTask("   ", "task-1"), /cannot be empty/);
});

test("toggleTask returns a toggled copy without changing the original", () => {
  const original = createTask("Write a workflow", "task-1");
  const completed = toggleTask(original);

  assert.equal(completed.completed, true);
  assert.equal(original.completed, false);
  assert.notEqual(completed, original);
});

test("filterTasks returns all, active, or completed tasks", () => {
  const tasks = [
    createTask("Run tests", "task-1"),
    toggleTask(createTask("Open a pull request", "task-2")),
  ];

  assert.equal(filterTasks(tasks).length, 2);
  assert.deepEqual(filterTasks(tasks, "active").map((task) => task.id), ["task-1"]);
  assert.deepEqual(filterTasks(tasks, "completed").map((task) => task.id), ["task-2"]);
  assert.throws(() => filterTasks(tasks, "later"), /Unknown task filter/);
});
