const STORAGE_KEY = "smart_study_planner_tasks";

// Default starter items so the dashboard looks populated on first open
const defaultTasks = [
  {
    id: 1,
    course: "Programming Fundamentals",
    title: "Functions & Arrays Lab Submission",
    type: "Assignment",
    date: getFutureDateString(3),
    completed: false
  },
  {
    id: 2,
    course: "Calculus & Analytical Geometry",
    title: "Midterm Exam",
    type: "Exam",
    date: getFutureDateString(7),
    completed: false
  },
  {
    id: 3,
    course: "ICT",
    title: "Website Project Proposal",
    type: "Study",
    date: getFutureDateString(1),
    completed: true
  }
];

function getFutureDateString(daysFromNow) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    return JSON.parse(saved);
  }
  return defaultTasks;
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

let tasks = loadTasks();
let activeFilter = "all";

const todayDateEl = document.getElementById("today-date");
const totalCountEl = document.getElementById("total-count");
const completedCountEl = document.getElementById("completed-count");
const nearestCountdownEl = document.getElementById("nearest-countdown");
const progressPercentEl = document.getElementById("progress-percent");
const progressFillEl = document.getElementById("progress-fill");

const taskForm = document.getElementById("task-form");
const courseInput = document.getElementById("course-input");
const titleInput = document.getElementById("title-input");
const typeInput = document.getElementById("type-input");
const dateInput = document.getElementById("date-input");

const taskListEl = document.getElementById("task-list");
const emptyMsgEl = document.getElementById("empty-msg");
const filterButtons = document.querySelectorAll(".filter-btn");

// Show formatted today's date in header
todayDateEl.textContent = new Date().toLocaleDateString("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric"
});

// Set minimum selectable date in form to today
dateInput.min = getFutureDateString(0);

function getDaysRemaining(targetDateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const parts = targetDateStr.split("-");
  const target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

  const diffMs = target - today;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

function formatCountdown(days) {
  if (days < 0) {
    return Math.abs(days) + "d overdue";
  }
  if (days === 0) {
    return "Due Today";
  }
  if (days === 1) {
    return "1 day left";
  }
  return days + " days left";
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter(function (t) {
    return t.completed;
  }).length;

  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  totalCountEl.textContent = total;
  completedCountEl.textContent = completed;
  progressPercentEl.textContent = percent + "%";
  progressFillEl.style.width = percent + "%";

  // Find nearest upcoming uncompleted deadline
  const upcoming = tasks
    .filter(function (t) {
      return !t.completed;
    })
    .map(function (t) {
      return getDaysRemaining(t.date);
    })
    .sort(function (a, b) {
      return a - b;
    });

  if (upcoming.length === 0) {
    nearestCountdownEl.textContent = "All clear!";
  } else {
    nearestCountdownEl.textContent = formatCountdown(upcoming[0]);
  }
}

function renderTasks() {
  // Sort tasks chronologically by target date
  const sorted = tasks.slice().sort(function (a, b) {
    return a.date.localeCompare(b.date);
  });

  const filtered = sorted.filter(function (task) {
    if (activeFilter === "pending") {
      return !task.completed;
    }
    if (activeFilter === "completed") {
      return task.completed;
    }
    return true;
  });

  taskListEl.textContent = "";

  if (filtered.length === 0) {
    emptyMsgEl.style.display = "block";
  } else {
    emptyMsgEl.style.display = "none";
  }

  for (let i = 0; i < filtered.length; i++) {
    const task = filtered[i];
    const daysLeft = getDaysRemaining(task.date);
    const isUrgent = !task.completed && daysLeft <= 2;

    const li = document.createElement("li");
    li.className = "task-item";
    if (task.completed) {
      li.classList.add("done");
    } else if (isUrgent) {
      li.classList.add("urgent");
    }

    const infoDiv = document.createElement("div");
    infoDiv.className = "task-info";

    const metaDiv = document.createElement("div");
    metaDiv.className = "task-meta";

    const tagSpan = document.createElement("span");
    tagSpan.className = "tag";
    tagSpan.textContent = task.type;

    const courseSpan = document.createElement("span");
    courseSpan.className = "course-name";
    courseSpan.textContent = task.course + " • " + task.date;

    metaDiv.appendChild(tagSpan);
    metaDiv.appendChild(courseSpan);

    const titleDiv = document.createElement("div");
    titleDiv.className = "task-title";
    titleDiv.textContent = task.title;

    infoDiv.appendChild(metaDiv);
    infoDiv.appendChild(titleDiv);

    const actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";

    const countdownSpan = document.createElement("span");
    countdownSpan.className = "countdown-pill";
    if (isUrgent) {
      countdownSpan.classList.add("urgent");
    }
    countdownSpan.textContent = task.completed ? "Done" : formatCountdown(daysLeft);

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.className = "icon-btn complete-btn";
    toggleBtn.textContent = task.completed ? "Undo" : "Complete";
    toggleBtn.addEventListener("click", function () {
      toggleTask(task.id);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "icon-btn delete-btn";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", function () {
      deleteTask(task.id);
    });

    actionsDiv.appendChild(countdownSpan);
    actionsDiv.appendChild(toggleBtn);
    actionsDiv.appendChild(deleteBtn);

    li.appendChild(infoDiv);
    li.appendChild(actionsDiv);
    taskListEl.appendChild(li);
  }

  updateStats();
}

function toggleTask(id) {
  for (let i = 0; i < tasks.length; i++) {
    if (tasks[i].id === id) {
      tasks[i].completed = !tasks[i].completed;
      break;
    }
  }
  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter(function (t) {
    return t.id !== id;
  });
  saveTasks();
  renderTasks();
}

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const newTask = {
    id: Date.now(),
    course: courseInput.value.trim(),
    title: titleInput.value.trim(),
    type: typeInput.value,
    date: dateInput.value,
    completed: false
  };

  if (!newTask.course || !newTask.title || !newTask.date) {
    return;
  }

  tasks.push(newTask);
  saveTasks();
  renderTasks();
  taskForm.reset();
});

for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", function () {
    for (let j = 0; j < filterButtons.length; j++) {
      filterButtons[j].classList.remove("active");
    }
    this.classList.add("active");
    activeFilter = this.getAttribute("data-filter");
    renderTasks();
  });
}

// Initial render
renderTasks();