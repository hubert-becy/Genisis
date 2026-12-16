const STORAGE_KEY = "nexora.tasks.v1";
const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const remainingCount = document.querySelector("#remaining-count");
const remainingLabel = document.querySelector("#remaining-label");
const clearCompletedButton = document.querySelector("#clear-completed");
const statusMessage = document.querySelector("#status-message");
const filterButtons = [...document.querySelectorAll("[data-filter]")];

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (!Array.isArray(savedTasks)) return [];
    return savedTasks.filter((task) =>
      task && typeof task.id === "string" && typeof task.text === "string" && typeof task.completed === "boolean"
    );
  } catch (error) {
    console.error("Impossible de charger les tâches enregistrées.", error);
    statusMessage.textContent = "Les tâches enregistrées n'ont pas pu être chargées.";
    return [];
  }
}

function saveTasks() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    return true;
  } catch (error) {
    console.error("Impossible d'enregistrer les tâches.", error);
    statusMessage.textContent = "Enregistrement impossible. Vérifiez l'espace disponible dans votre navigateur.";
    return false;
  }
}

function getVisibleTasks() {
  if (currentFilter === "active") return tasks.filter((task) => !task.completed);
  if (currentFilter === "completed") return tasks.filter((task) => task.completed);
  return tasks;
}

function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.completed ? " is-complete" : ""}`;

  const toggleButton = document.createElement("button");
  toggleButton.className = "task-toggle";
  toggleButton.type = "button";
  toggleButton.setAttribute("aria-label", task.completed ? `Marquer « ${task.text} » comme à faire` : `Terminer « ${task.text} »`);
  toggleButton.setAttribute("aria-pressed", String(task.completed));
  toggleButton.textContent = task.completed ? "✓" : "";
  toggleButton.addEventListener("click", () => {
    tasks = tasks.map((itemTask) => itemTask.id === task.id ? { ...itemTask, completed: !itemTask.completed } : itemTask);
    if (saveTasks()) statusMessage.textContent = "Tâche mise à jour.";
    render();
  });

  const text = document.createElement("span");
  text.className = "task-text";
  text.textContent = task.text;

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-button";
  deleteButton.type = "button";
  deleteButton.setAttribute("aria-label", `Supprimer « ${task.text} »`);
  deleteButton.textContent = "×";
  deleteButton.addEventListener("click", () => {
    tasks = tasks.filter((itemTask) => itemTask.id !== task.id);
    if (saveTasks()) statusMessage.textContent = "Tâche supprimée.";
    render();
  });

  item.append(toggleButton, text, deleteButton);
  return item;
}

function render() {
  const visibleTasks = getVisibleTasks();
  taskList.replaceChildren(...visibleTasks.map(createTaskElement));
  emptyState.hidden = visibleTasks.length > 0;

  const remaining = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = String(remaining);
  remainingLabel.textContent = remaining === 1 ? "tâche à faire" : "tâches à faire";
  clearCompletedButton.hidden = !tasks.some((task) => task.completed);

  filterButtons.forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;
    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) {
    taskInput.focus();
    return;
  }

  tasks.unshift({
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    text,
    completed: false,
  });
  taskInput.value = "";
  if (saveTasks()) statusMessage.textContent = "Tâche ajoutée.";
  render();
  taskInput.focus();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    render();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  if (saveTasks()) statusMessage.textContent = "Les tâches terminées ont été effacées.";
  render();
});

render();
