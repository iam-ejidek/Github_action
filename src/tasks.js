export function createTask(title, id = globalThis.crypto.randomUUID()) {
  const cleanTitle = title.trim();

  if (!cleanTitle) {
    throw new Error("Task title cannot be empty.");
  }

  return { id, title: cleanTitle, completed: false };
}

export function toggleTask(task) {
  return { ...task, completed: !task.completed };
}

export function filterTasks(tasks, filter = "all") {
  if (filter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (filter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  if (filter === "all") {
    return tasks;
  }

  throw new Error(`Unknown task filter: ${filter}`);
}
