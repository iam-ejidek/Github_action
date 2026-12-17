import { createTask, filterTasks, toggleTask } from "./tasks.js";

const form = document.querySelector("#task-form");
const input = document.querySelector("#task-title");
const list = document.querySelector("#task-list");
const count = document.querySelector("#task-count");
const filters = document.querySelector("#filters");

let tasks = JSON.parse(localStorage.getItem("actions-practice-tasks") ?? "[]");
let activeFilter = "all";

function saveTasks() {
  localStorage.setItem("actions-practice-tasks", JSON.stringify(tasks));
}

function renderTasks() {
  const visibleTasks = filterTasks(tasks, activeFilter);
  list.replaceChildren();

  for (const task of visibleTasks) {
    const item = document.createElement("li");
    item.className = task.completed ? "task task--done" : "task";

    const toggle = document.createElement("button");
    toggle.className = "task__toggle";
    toggle.type = "button";
    toggle.dataset.taskId = task.id;
    toggle.setAttribute("aria-label", `${task.completed ? "Mark active" : "Complete"}: ${task.title}`);
    toggle.textContent = task.completed ? "✓" : "";

    const title = document.createElement("span");
    title.className = "task__title";
    title.textContent = task.title;

    const remove = document.createElement("button");
    remove.className = "task__delete";
    remove.type = "button";
    remove.dataset.deleteId = task.id;
    remove.setAttribute("aria-label", `Delete: ${task.title}`);
    remove.textContent = "×";

    item.append(toggle, title, remove);
    list.append(item);
  }

  const remaining = tasks.filter((task) => !task.completed).length;
  count.textContent = `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;
  saveTasks();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  try {
    tasks = [createTask(input.value), ...tasks];
    input.value = "";
    renderTasks();
    input.focus();
  } catch (error) {
    input.setCustomValidity(error.message);
    input.reportValidity();
  }
});

input.addEventListener("input", () => input.setCustomValidity(""));

list.addEventListener("click", (event) => {
  const toggleButton = event.target.closest("[data-task-id]");
  const deleteButton = event.target.closest("[data-delete-id]");

  if (toggleButton) {
    tasks = tasks.map((task) =>
      task.id === toggleButton.dataset.taskId ? toggleTask(task) : task,
    );
    renderTasks();
  }

  if (deleteButton) {
    tasks = tasks.filter((task) => task.id !== deleteButton.dataset.deleteId);
    renderTasks();
  }
});

filters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-filter]");
  if (!button) return;

  activeFilter = button.dataset.filter;
  filters.querySelectorAll("button").forEach((filterButton) => {
    filterButton.setAttribute("aria-pressed", String(filterButton === button));
  });
  renderTasks();
});

renderTasks();
