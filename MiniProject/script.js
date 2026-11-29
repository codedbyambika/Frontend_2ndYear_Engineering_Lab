const $ = (id) => document.getElementById(id);

const STORAGE_KEY = "focusflow_tasks_v1";
let tasks = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentView = "all";
let activeFilter = "all";

const today = new Date();
$("todayDate").textContent = today.toLocaleDateString("en-IN", {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  render();
}

function render() {
  const completed = tasks.filter((t) => t.done).length;
  const pending = tasks.length - completed;
  const percent = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;
  $("completedCount").textContent = completed;
  $("pendingCount").textContent = pending;
  $("progressPercent").textContent = percent + "%";
  $("progressBar").style.width = percent + "%";
  $("progressCaption").textContent = tasks.length
    ? `${completed} of ${tasks.length} completed`
    : "Let's get started";
  $("taskSummary").textContent =
    `${tasks.length} task${tasks.length === 1 ? "" : "s"} in your list`;

  let shown = tasks.filter((t) => {
    if (currentView === "today") return true;
    if (currentView === "completed") return t.done;
    return true;
  });
  if (activeFilter === "pending") shown = shown.filter((t) => !t.done);
  if (activeFilter === "completed") shown = shown.filter((t) => t.done);

  $("taskList").innerHTML = "";
  $("emptyState").style.display = shown.length ? "none" : "block";
  shown.forEach((task) => {
    const item = document.createElement("div");
    item.className = `task-item ${task.done ? "done" : ""}`;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.title} completed`);
    checkbox.addEventListener("change", () => {
      task.done = checkbox.checked;
      saveTasks();
      if (task.done) showToast("Task completed. Great job! ✨");
    });
    const main = document.createElement("div");
    main.className = "task-main";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const subject = document.createElement("span");
    subject.className = "subject-tag";
    subject.textContent = task.subject;
    const priority = document.createElement("span");
    priority.className = `priority ${task.priority.toLowerCase()}`;
    priority.textContent = `${task.priority} priority`;
    meta.append(subject, priority);
    main.append(title, meta);
    const del = document.createElement("button");
    del.className = "delete-task";
    del.type = "button";
    del.textContent = "×";
    del.title = "Delete task";
    del.addEventListener("click", () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      saveTasks();
      showToast("Task deleted");
    });
    item.append(checkbox, main, del);
    $("taskList").append(item);
  });
}

$("taskForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const title = $("taskInput").value.trim();
  if (!title) return;
  tasks.unshift({
    id:
      window.crypto && crypto.randomUUID
        ? crypto.randomUUID()
        : String(Date.now()),
    title,
    subject: $("subjectInput").value,
    priority: $("priorityInput").value,
    done: false,
  });
  $("taskInput").value = "";
  currentView = "all";
  activeFilter = "all";
  $("taskFilter").value = "all";
  updateNavigation("all");
  saveTasks();
  showToast("Task added to your plan!");
});

$("taskFilter").addEventListener("change", (e) => {
  activeFilter = e.target.value;
  render();
});
$("clearCompleted").addEventListener("click", () => {
  const before = tasks.length;
  tasks = tasks.filter((t) => !t.done);
  saveTasks();
  showToast(
    before === tasks.length
      ? "No completed tasks to clear"
      : "Completed tasks cleared",
  );
});

function updateNavigation(view) {
  document
    .querySelectorAll(".nav-item[data-view]")
    .forEach((btn) =>
      btn.classList.toggle("active", btn.dataset.view === view),
    );
  $("pageLabel").textContent =
    view === "all"
      ? "My dashboard"
      : view === "today"
        ? "Today's tasks"
        : "Completed";
  $("taskHeading").textContent =
    view === "all"
      ? "Your tasks"
      : view === "today"
        ? "Today's tasks"
        : "Completed tasks";
}
document.querySelectorAll(".nav-item[data-view]").forEach((btn) =>
  btn.addEventListener("click", () => {
    currentView = btn.dataset.view;
    activeFilter = "all";
    $("taskFilter").value = "all";
    updateNavigation(currentView);
    render();
  }),
);
$("openTaskBtn").addEventListener("click", () => {
  $("taskInput").focus();
  window.scrollTo({ top: 0, behavior: "smooth" });
});
$("focusNav").addEventListener("click", () => {
  $("timerPanel").scrollIntoView({ behavior: "smooth", block: "center" });
  showToast("Your focus space is ready");
});

let toastTimer;
function showToast(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2200);
}

// Pomodoro timer
const circumference = 2 * Math.PI * 96;
let duration = 25 * 60;
let remaining = duration;
let timerInterval = null;
let running = false;
$("timerProgress").style.strokeDasharray = circumference;
function formatTime(seconds) {
  const min = Math.floor(seconds / 60)
    .toString()
    .padStart(2, "0");
  const sec = (seconds % 60).toString().padStart(2, "0");
  return `${min}:${sec}`;
}
function updateTimer() {
  $("timerDisplay").textContent = formatTime(remaining);
  $("timerProgress").style.strokeDashoffset =
    circumference * (1 - remaining / duration);
  $("timerHint").textContent = running
    ? "You're in the zone"
    : remaining === duration
      ? "Ready when you are"
      : "Paused — take your time";
}
function stopTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  running = false;
  $("startTimer").textContent = "▶ Resume";
}
$("startTimer").addEventListener("click", () => {
  if (running) {
    stopTimer();
    updateTimer();
    return;
  }
  running = true;
  $("startTimer").textContent = "Ⅱ Pause";
  $("timerHint").textContent = "You're in the zone";
  timerInterval = setInterval(() => {
    remaining--;
    if (remaining <= 0) {
      remaining = 0;
      stopTimer();
      $("startTimer").textContent = "▶ Start again";
      showToast("Session complete! Take a little break 🎉");
      if ("Notification" in window && Notification.permission === "granted")
        new Notification("FocusFlow", {
          body: "Your focus session is complete. Well done!",
        });
    }
    updateTimer();
  }, 1000);
});
$("resetTimer").addEventListener("click", () => {
  stopTimer();
  remaining = duration;
  $("startTimer").textContent = "▶ Start focus";
  updateTimer();
});
document.querySelectorAll(".timer-tab").forEach((tab) =>
  tab.addEventListener("click", () => {
    stopTimer();
    document
      .querySelectorAll(".timer-tab")
      .forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    duration = Number(tab.dataset.minutes) * 60;
    remaining = duration;
    $("timerMode").textContent =
      tab.dataset.mode.toUpperCase() +
      (tab.dataset.mode === "Focus" ? " SESSION" : "");
    $("startTimer").textContent =
      tab.dataset.mode === "Focus" ? "▶ Start focus" : "▶ Start break";
    updateTimer();
  }),
);

const tips = [
  "Put your phone away and focus on one small task. Your future self will thank you.",
  "Try active recall: close your notes and explain the concept in your own words.",
  "Break a big chapter into tiny, manageable tasks. Starting becomes easier.",
  "Take a short break after a focused session. Rest helps your brain retain information.",
  "Study your toughest subject when your energy and attention are at their best.",
  "Before you finish, write down the first task you'll tackle in your next session.",
];
$("newTip").addEventListener("click", () => {
  let next = tips[Math.floor(Math.random() * tips.length)];
  if (tips.length > 1 && next === $("studyTip").textContent)
    next = tips[(tips.indexOf(next) + 1) % tips.length];
  $("studyTip").textContent = next;
});

render();
updateTimer();
