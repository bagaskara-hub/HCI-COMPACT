const storageKey = "studyPlannerTasks";

const demoTasks = [
  {
    id: "task-1",
    title: "Review HCI lecture notes",
    subject: "Human Computer Interaction",
    date: new Date().toISOString().slice(0, 10),
    time: "19:00",
    priority: "High",
    status: "Pending",
    notes: "Focus on persona, task flow, and user journey."
  },
  {
    id: "task-2",
    title: "Prepare database quiz",
    subject: "Database Systems",
    date: addDays(2),
    time: "15:30",
    priority: "Medium",
    status: "In Progress",
    notes: "Practice normalization and SQL join questions."
  },
  {
    id: "task-3",
    title: "Submit web project report",
    subject: "Web Application Development",
    date: addDays(5),
    time: "23:00",
    priority: "High",
    status: "Pending",
    notes: "Attach screenshots and testing evidence."
  }
];

const state = {
  tasks: loadTasks(),
  filter: "All",
  search: "",
  sort: "date"
};

const elements = {
  taskForm: document.querySelector("#taskForm"),
  taskId: document.querySelector("#taskId"),
  titleInput: document.querySelector("#titleInput"),
  subjectInput: document.querySelector("#subjectInput"),
  dateInput: document.querySelector("#dateInput"),
  timeInput: document.querySelector("#timeInput"),
  priorityInput: document.querySelector("#priorityInput"),
  statusInput: document.querySelector("#statusInput"),
  notesInput: document.querySelector("#notesInput"),
  submitBtn: document.querySelector("#submitBtn"),
  cancelEditBtn: document.querySelector("#cancelEditBtn"),
  formTitle: document.querySelector("#formTitle"),
  taskList: document.querySelector("#taskList"),
  emptyState: document.querySelector("#emptyState"),
  filterInput: document.querySelector("#filterInput"),
  sortInput: document.querySelector("#sortInput"),
  searchInput: document.querySelector("#searchInput"),
  resetDemoBtn: document.querySelector("#resetDemoBtn"),
  clearCompletedBtn: document.querySelector("#clearCompletedBtn"),
  clearSearchBtn: document.querySelector("#clearSearchBtn"),
  progressText: document.querySelector("#progressText"),
  progressBar: document.querySelector("#progressBar"),
  totalTasks: document.querySelector("#totalTasks"),
  completedTasks: document.querySelector("#completedTasks"),
  highPriorityTasks: document.querySelector("#highPriorityTasks"),
  upcomingTasks: document.querySelector("#upcomingTasks"),
  todayCount: document.querySelector("#todayCount")
};

document.querySelectorAll(".nav-tab").forEach((button) => {
  button.addEventListener("click", () => switchView(button.dataset.view));
});

elements.taskForm.addEventListener("submit", handleSubmit);
elements.cancelEditBtn.addEventListener("click", resetForm);
elements.filterInput.addEventListener("change", (event) => {
  setFilter(event.target.value);
});
elements.sortInput.addEventListener("change", (event) => {
  state.sort = event.target.value;
  render();
});
elements.searchInput.addEventListener("input", (event) => {
  state.search = event.target.value.trim().toLowerCase();
  render();
});
elements.clearSearchBtn.addEventListener("click", () => {
  elements.searchInput.value = "";
  state.search = "";
  render();
});
elements.resetDemoBtn.addEventListener("click", () => {
  state.tasks = [...demoTasks];
  saveTasks();
  resetForm();
  render();
});
elements.clearCompletedBtn.addEventListener("click", () => {
  state.tasks = state.tasks.filter((task) => task.status !== "Done");
  saveTasks();
  render();
});

document.querySelectorAll("[data-filter-button]").forEach((button) => {
  button.addEventListener("click", () => setFilter(button.dataset.filterButton));
});

document.querySelectorAll("[data-quick-date]").forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.quickDate;
    const days = value === "today" ? 0 : value === "tomorrow" ? 1 : 7;
    elements.dateInput.value = addDays(days);
  });
});

document.querySelectorAll("[data-quick-time]").forEach((button) => {
  button.addEventListener("click", () => {
    elements.timeInput.value = button.dataset.quickTime;
  });
});

if (!state.tasks.length) {
  state.tasks = [...demoTasks];
  saveTasks();
}

render();

function handleSubmit(event) {
  event.preventDefault();

  const task = {
    id: elements.taskId.value || `task-${Date.now()}`,
    title: elements.titleInput.value.trim(),
    subject: elements.subjectInput.value.trim(),
    date: elements.dateInput.value,
    time: elements.timeInput.value,
    priority: elements.priorityInput.value,
    status: elements.statusInput.value,
    notes: elements.notesInput.value.trim()
  };

  const existingIndex = state.tasks.findIndex((item) => item.id === task.id);

  if (existingIndex >= 0) {
    state.tasks[existingIndex] = task;
  } else {
    state.tasks.push(task);
  }

  sortTasks();
  saveTasks();
  resetForm();
  render();
}

function render() {
  renderMetrics();
  renderTasks();
}

function renderMetrics() {
  const today = new Date().toISOString().slice(0, 10);
  const completed = state.tasks.filter((task) => task.status === "Done").length;
  const high = state.tasks.filter((task) => task.priority === "High").length;
  const upcoming = state.tasks.filter((task) => task.status !== "Done" && task.date >= today).length;
  const dueToday = state.tasks.filter((task) => task.status !== "Done" && task.date === today).length;
  const progress = state.tasks.length ? Math.round((completed / state.tasks.length) * 100) : 0;

  elements.totalTasks.textContent = state.tasks.length;
  elements.completedTasks.textContent = completed;
  elements.highPriorityTasks.textContent = high;
  elements.upcomingTasks.textContent = upcoming;
  elements.todayCount.textContent = dueToday;
  elements.progressText.textContent = `${progress}%`;
  elements.progressBar.style.width = `${progress}%`;
}

function renderTasks() {
  const tasks = getVisibleTasks();
  elements.taskList.innerHTML = "";
  elements.emptyState.classList.toggle("hidden", tasks.length > 0);

  tasks.forEach((task) => {
    const card = document.createElement("article");
    card.className = `task-card priority-${task.priority.toLowerCase()}`;
    card.innerHTML = `
      <div class="task-top">
        <div>
          <h4 class="task-title">${escapeHtml(task.title)}</h4>
          <p class="task-subject">${escapeHtml(task.subject)}</p>
        </div>
        <div class="task-meta">
          <span class="badge ${task.priority.toLowerCase()}">${task.priority}</span>
          <span class="badge status">${task.status}</span>
        </div>
      </div>
      <p class="task-meta">
        <span>${formatDate(task.date)}</span>
        <span>${task.time}</span>
      </p>
      ${task.notes ? `<p class="task-notes">${escapeHtml(task.notes)}</p>` : ""}
      <div class="task-actions">
        <button class="edit-btn" type="button" data-action="edit" data-id="${task.id}">Edit</button>
        <button class="progress-btn" type="button" data-action="progress" data-id="${task.id}">${getProgressButtonLabel(task.status)}</button>
        <button class="done-btn" type="button" data-action="done" data-id="${task.id}">Mark Done</button>
        <button class="copy-btn" type="button" data-action="copy" data-id="${task.id}">Duplicate</button>
        <button class="delete-btn" type="button" data-action="delete" data-id="${task.id}">Delete</button>
      </div>
    `;
    elements.taskList.appendChild(card);
  });

  elements.taskList.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => handleTaskAction(button.dataset.action, button.dataset.id));
  });
}

function getVisibleTasks() {
  const today = new Date().toISOString().slice(0, 10);

  return [...state.tasks].filter((task) => {
    const matchesSearch = [task.title, task.subject, task.notes]
      .join(" ")
      .toLowerCase()
      .includes(state.search);

    const matchesFilter =
      state.filter === "All" ||
      task.status === state.filter ||
      (state.filter === "Today" && task.date === today) ||
      (state.filter === "High" && task.priority === "High");

    return matchesSearch && matchesFilter;
  }).sort(compareTasks);
}

function handleTaskAction(action, id) {
  const task = state.tasks.find((item) => item.id === id);
  if (!task) return;

  if (action === "edit") {
    elements.taskId.value = task.id;
    elements.titleInput.value = task.title;
    elements.subjectInput.value = task.subject;
    elements.dateInput.value = task.date;
    elements.timeInput.value = task.time;
    elements.priorityInput.value = task.priority;
    elements.statusInput.value = task.status;
    elements.notesInput.value = task.notes;
    elements.submitBtn.textContent = "Save Changes";
    elements.formTitle.textContent = "Edit Study Task";
    elements.cancelEditBtn.classList.remove("hidden");
    elements.titleInput.focus();
  }

  if (action === "done") {
    task.status = "Done";
    saveTasks();
    render();
  }

  if (action === "progress") {
    task.status = task.status === "Pending" ? "In Progress" : "Pending";
    saveTasks();
    render();
  }

  if (action === "copy") {
    state.tasks.push({
      ...task,
      id: `task-${Date.now()}`,
      title: `${task.title} Copy`,
      status: "Pending"
    });
    sortTasks();
    saveTasks();
    render();
  }

  if (action === "delete") {
    state.tasks = state.tasks.filter((item) => item.id !== id);
    saveTasks();
    render();
  }
}

function resetForm() {
  elements.taskForm.reset();
  elements.taskId.value = "";
  elements.priorityInput.value = "Medium";
  elements.statusInput.value = "Pending";
  elements.submitBtn.textContent = "Add Task";
  elements.formTitle.textContent = "Add Study Task";
  elements.cancelEditBtn.classList.add("hidden");
}

function switchView(viewName) {
  document.querySelectorAll(".nav-tab").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === viewName);
  });

  document.querySelectorAll(".view").forEach((view) => {
    view.classList.remove("active");
  });

  document.querySelector(`#${viewName}View`).classList.add("active");
}

function sortTasks() {
  state.tasks.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

function setFilter(value) {
  state.filter = value;
  elements.filterInput.value = value;
  document.querySelectorAll("[data-filter-button]").forEach((button) => {
    button.classList.toggle("active", button.dataset.filterButton === value);
  });
  render();
}

function compareTasks(a, b) {
  const priorityOrder = { High: 0, Medium: 1, Low: 2 };
  const statusOrder = { Pending: 0, "In Progress": 1, Done: 2 };

  if (state.sort === "priority") {
    return priorityOrder[a.priority] - priorityOrder[b.priority] || compareByDate(a, b);
  }

  if (state.sort === "status") {
    return statusOrder[a.status] - statusOrder[b.status] || compareByDate(a, b);
  }

  if (state.sort === "subject") {
    return a.subject.localeCompare(b.subject) || compareByDate(a, b);
  }

  return compareByDate(a, b);
}

function compareByDate(a, b) {
  return `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);
}

function getProgressButtonLabel(status) {
  return status === "In Progress" ? "Set Pending" : "Start";
}

function saveTasks() {
  localStorage.setItem(storageKey, JSON.stringify(state.tasks));
}

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric"
  }).format(new Date(`${value}T00:00:00`));
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
