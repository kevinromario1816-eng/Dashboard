import { auth } from "../Auth.js";
import { api } from "../api.js";

// ─── Column config ────────────────────────────────────────────────────────────
const COLUMNS = [
  { id: "todo",        label: "To Do",       accent: "bg-surface-container-high text-on-surface-variant" },
  { id: "in-progress", label: "In Progress", accent: "bg-primary-container text-on-primary" },
  { id: "in-review",   label: "In Review",   accent: "bg-surface-container-high text-on-surface-variant" },
  { id: "done",        label: "Done",        accent: "bg-surface-container-high text-on-surface-variant" }
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
function statusLabel(status) {
  return COLUMNS.find(c => c.id === status)?.label ?? status;
}

function cardClasses(status) {
  return status === "done"
    ? "task-card bg-surface/60 border border-outline-variant rounded-xl p-md shadow-sm opacity-80"
    : status === "in-progress"
      ? "task-card bg-surface border-l-4 border-l-primary border border-outline-variant rounded-xl p-md shadow-sm"
      : "task-card bg-surface border border-outline-variant rounded-xl p-md shadow-sm";
}

function renderCard(task, user, currentUser, allUsers) {
  const isAdmin  = currentUser.role === "admin";
  const isOwner  = task.userId === currentUser.id;
  const canEdit  = isAdmin || isOwner;
  const isDone   = task.status === "done";
  const assigned = allUsers.find(u => u.id === task.userId);

  return `
    <div class="${cardClasses(task.status)}" data-task-id="${task.id}">
      <div class="flex items-start justify-between mb-xs">
        <span class="bg-primary-fixed text-on-primary-fixed-variant px-2 py-0.5 rounded-full font-label-sm text-label-sm">
          ${assigned ? assigned.name : "Unassigned"}
        </span>
        ${isDone ? `<span class="material-symbols-outlined text-tertiary-container text-sm" style="font-variation-settings:'FILL' 1">check_circle</span>` : ""}
      </div>
      <h4 class="font-label-md text-label-md text-on-surface mb-xs ${isDone ? "line-through" : ""}">${task.title}</h4>
      <p class="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">${task.description}</p>
      <div class="mt-md flex items-center justify-between">
        <span class="font-label-sm text-label-sm text-outline">${isDone ? "Completed" : statusLabel(task.status)}</span>
        ${canEdit ? `
          <div class="flex items-center gap-2">
            <button class="btn-edit-task text-primary font-label-sm text-label-sm hover:underline" data-id="${task.id}">Edit</button>
            ${isAdmin ? `<button class="btn-delete-task text-error font-label-sm text-label-sm hover:underline" data-id="${task.id}">Delete</button>` : ""}
          </div>
        ` : ""}
      </div>
    </div>
  `;
}

function renderColumn(col, tasks, currentUser, allUsers) {
  const colTasks = tasks.filter(t => t.status === col.id);
  return `
    <div class="kanban-column flex flex-col w-1/4 h-full">
      <div class="flex items-center justify-between mb-md">
        <div class="flex items-center gap-2">
          <h3 class="font-title-sm text-title-sm text-on-surface">${col.label}</h3>
          <span class="${col.accent} px-2 py-0.5 rounded-full font-label-sm text-label-sm">${colTasks.length}</span>
        </div>
        <button class="material-symbols-outlined text-outline">more_horiz</button>
      </div>
      <div class="flex-1 space-y-md p-2 bg-surface-container-low/50 rounded-xl overflow-y-auto custom-scrollbar" id="col-${col.id}">
        ${colTasks.length
          ? colTasks.map(t => renderCard(t, null, currentUser, allUsers)).join("")
          : `<p class="font-body-sm text-body-sm text-outline text-center pt-6">No tasks</p>`
        }
      </div>
    </div>
  `;
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function renderModal(task = null, currentUser, allUsers) {
  const isAdmin   = currentUser.role === "admin";
  const isNewTask = !task;
  const title     = isNewTask ? "New Task" : "Edit Task";

  // Coder editing: only status + description
  const coderEdit = !isAdmin && task;

  const statusOptions = COLUMNS.map(c => `
    <option value="${c.id}" ${task?.status === c.id ? "selected" : ""}>${c.label}</option>
  `).join("");

  const userOptions = allUsers.map(u => `
    <option value="${u.id}" ${task?.userId === u.id ? "selected" : ""}>${u.name} (${u.role})</option>
  `).join("");

  return `
    <div id="taskModal" class="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/30 backdrop-blur-sm">
      <div class="bg-surface-container-lowest border border-outline-variant rounded-xl shadow-xl w-full max-w-md mx-4 p-xl space-y-lg">

        <div class="flex items-center justify-between">
          <h2 class="font-headline-md text-headline-md text-on-surface">${title}</h2>
          <button id="closeModal" class="material-symbols-outlined text-outline hover:text-on-surface transition-colors">close</button>
        </div>

        <form id="taskForm" class="space-y-lg">
          <input type="hidden" id="taskId" value="${task?.id ?? ""}" />

          <!-- Title (admin only on create/edit, hidden for coder) -->
          <div class="space-y-sm ${coderEdit ? "hidden" : ""}">
            <label class="font-label-md text-label-md text-on-surface" for="taskTitle">Title</label>
            <input
              class="w-full px-md py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface input-focus-ring transition-all placeholder:text-outline"
              id="taskTitle" type="text" placeholder="Task title"
              value="${task?.title ?? ""}"
              ${coderEdit ? "disabled" : "required"}
            />
          </div>

          <!-- Description -->
          <div class="space-y-sm">
            <label class="font-label-md text-label-md text-on-surface" for="taskDesc">Description</label>
            <textarea
              class="w-full px-md py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface input-focus-ring transition-all placeholder:text-outline resize-none"
              id="taskDesc" rows="3" placeholder="Task description"
              ${isNewTask ? "required" : ""}
            >${task?.description ?? ""}</textarea>
          </div>

          <!-- Status -->
          <div class="space-y-sm">
            <label class="font-label-md text-label-md text-on-surface" for="taskStatus">Status</label>
            <select
              class="w-full px-md py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface input-focus-ring transition-all"
              id="taskStatus"
            >
              ${statusOptions}
            </select>
          </div>

          <!-- Assigned user (admin only) -->
          ${isAdmin ? `
            <div class="space-y-sm">
              <label class="font-label-md text-label-md text-on-surface" for="taskUser">Assigned to</label>
              <select
                class="w-full px-md py-md bg-white border border-outline-variant rounded-lg font-body-md text-body-md text-on-surface input-focus-ring transition-all"
                id="taskUser"
              >
                ${userOptions}
              </select>
            </div>
          ` : ""}

          <!-- Actions -->
          <div class="flex gap-md pt-sm">
            <button type="button" id="cancelModal"
              class="flex-1 border border-outline-variant text-on-surface font-label-md text-label-md py-md rounded-lg hover:bg-surface-container-low transition-colors">
              Cancel
            </button>
            <button type="submit"
              class="flex-1 bg-primary text-on-primary font-label-md text-label-md py-md rounded-lg hover:opacity-90 transition-opacity">
              ${isNewTask ? "Create Task" : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

// ─── Board page ───────────────────────────────────────────────────────────────
const board = {
  render() {
    const user = auth.getUser();
    return `
      <div class="bg-background text-on-background overflow-hidden h-screen flex">

        <!-- SIDEBAR -->
        <aside class="hidden md:flex flex-col pt-md pb-xl gap-xs h-full bg-surface-container-low border-r border-outline-variant w-[280px] shrink-0">
          <div class="px-gutter mb-xl">
            <h1 class="font-headline-md text-headline-md font-bold text-primary">Riwiflow</h1>
            <p class="font-body-sm text-body-sm text-on-surface-variant">Product Team</p>
          </div>
          <nav class="flex-1 space-y-1">
            <a class="flex items-center bg-primary-fixed text-on-primary-fixed-variant rounded-lg mx-2 px-4 py-3 font-body-sm text-body-sm transition-all" href="#">
              <span class="material-symbols-outlined mr-3">dashboard</span>Dashboard
            </a>
            <a class="flex items-center text-secondary hover:text-primary hover:bg-primary-container/10 px-4 py-3 mx-2 font-body-sm text-body-sm rounded-lg transition-all" href="#">
              <span class="material-symbols-outlined mr-3">assignment</span>Projects
            </a>
            <a class="flex items-center text-secondary hover:text-primary hover:bg-primary-container/10 px-4 py-3 mx-2 font-body-sm text-body-sm rounded-lg transition-all" href="#">
              <span class="material-symbols-outlined mr-3">group</span>Team
            </a>
            <a class="flex items-center text-secondary hover:text-primary hover:bg-primary-container/10 px-4 py-3 mx-2 font-body-sm text-body-sm rounded-lg transition-all" href="#">
              <span class="material-symbols-outlined mr-3">bar_chart</span>Reports
            </a>
            <a class="flex items-center text-secondary hover:text-primary hover:bg-primary-container/10 px-4 py-3 mx-2 font-body-sm text-body-sm rounded-lg transition-all" href="#">
              <span class="material-symbols-outlined mr-3">settings</span>Settings
            </a>
          </nav>
          <div class="px-4 mt-auto space-y-sm">
            <!-- New Task button — admin only -->
            ${user?.role === "admin" ? `
              <button id="btnNewTask" class="w-full bg-primary text-on-primary py-3 rounded-xl font-label-md text-label-md flex items-center justify-center gap-2 shadow-sm hover:opacity-90 transition-opacity">
                <span class="material-symbols-outlined">add</span>New Task
              </button>
            ` : ""}
            <!-- Logout -->
            <button id="btnLogout" class="w-full border border-outline-variant text-secondary py-3 rounded-xl font-label-md text-label-md flex items-center justify-center gap-2 hover:bg-surface-container transition-colors">
              <span class="material-symbols-outlined">logout</span>Sign Out
            </button>
          </div>
        </aside>

        <!-- MAIN -->
        <main class="flex-1 flex flex-col min-w-0">

          <!-- Topbar -->
          <header class="flex justify-between items-center h-16 px-gutter w-full bg-surface border-b border-outline-variant z-40">
            <div class="flex items-center gap-4 flex-1">
              <div class="relative max-w-md w-full">
                <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">search</span>
                <input id="searchInput"
                  class="w-full pl-10 pr-4 py-2 bg-surface-container border border-outline-variant rounded-full font-body-md text-body-md focus:outline-none focus:ring-2 focus:ring-primary/20"
                  placeholder="Search tasks..." type="text"
                />
              </div>
            </div>
            <div class="flex items-center gap-4 ml-4">
              <!-- Role badge -->
              <span class="px-3 py-1 rounded-full font-label-sm text-label-sm ${user?.role === "admin" ? "bg-primary-fixed text-on-primary-fixed-variant" : "bg-secondary-container text-secondary"}">
                ${user?.role ?? ""}
              </span>
              <button class="material-symbols-outlined text-on-surface-variant hover:bg-surface-container-low p-2 rounded-full transition-colors">notifications</button>
              <div class="flex items-center gap-2">
                <img alt="User profile" class="w-8 h-8 rounded-full border border-outline-variant object-cover" src="https://i.pravatar.cc/80?img=12" />
                <span class="font-label-md text-label-md text-on-surface hidden lg:block">${user?.name ?? ""}</span>
              </div>
            </div>
          </header>

          <!-- Kanban board -->
          <div class="flex-1 overflow-x-auto p-gutter custom-scrollbar">
            <div id="kanbanBoard" class="flex gap-gutter h-full">
              <!-- Columns rendered by mounted() -->
              <div class="flex items-center justify-center w-full">
                <span class="material-symbols-outlined animate-spin text-primary text-4xl">progress_activity</span>
              </div>
            </div>
          </div>
        </main>
      </div>
    `;
  },

  async mounted() {
    const currentUser = auth.getUser();
    if (!currentUser) return;

    // ── Load data ──────────────────────────────────────────────────────────────
    let tasks = [], allUsers = [];
    try {
      [tasks, allUsers] = await Promise.all([api.getTasks(), api.getUsers()]);
    } catch {
      document.getElementById("kanbanBoard").innerHTML =
        `<p class="text-error font-body-md text-body-md p-gutter">Could not connect to json-server. Make sure it is running on port 3000.</p>`;
      return;
    }

    // ── Render columns ─────────────────────────────────────────────────────────
    const renderBoard = (taskList) => {
      document.getElementById("kanbanBoard").innerHTML =
        COLUMNS.map(col => renderColumn(col, taskList, currentUser, allUsers)).join("");
      bindCardEvents(taskList);
    };

    renderBoard(tasks);

    // ── Search ─────────────────────────────────────────────────────────────────
    document.getElementById("searchInput")?.addEventListener("input", (e) => {
      const q = e.target.value.toLowerCase();
      const filtered = tasks.filter(t =>
        t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
      );
      renderBoard(filtered);
    });

    // ── New Task (admin) ───────────────────────────────────────────────────────
    document.getElementById("btnNewTask")?.addEventListener("click", () => {
      openModal(null, currentUser, allUsers, async (data) => {
        const created = await api.createTask({ ...data, status: data.status || "todo" });
        tasks.push(created);
        renderBoard(tasks);
      });
    });

    // ── Logout ─────────────────────────────────────────────────────────────────
    document.getElementById("btnLogout")?.addEventListener("click", () => auth.logout());

    // ── Card event delegation ──────────────────────────────────────────────────
    function bindCardEvents(taskList) {
      document.querySelectorAll(".btn-edit-task").forEach(btn => {
        btn.addEventListener("click", () => {
          const task = taskList.find(t => t.id == btn.dataset.id);
          if (!task) return;
          openModal(task, currentUser, allUsers, async (data) => {
            const updated = await api.updateTask(task.id, data);
            const idx = tasks.findIndex(t => t.id === task.id);
            if (idx !== -1) tasks[idx] = { ...tasks[idx], ...updated };
            renderBoard(tasks);
          });
        });
      });

      document.querySelectorAll(".btn-delete-task").forEach(btn => {
        btn.addEventListener("click", async () => {
          if (!confirm("Delete this task?")) return;
          await api.deleteTask(Number(btn.dataset.id));
          tasks = tasks.filter(t => t.id != btn.dataset.id);
          renderBoard(tasks);
        });
      });
    }
  }
};

// ─── Modal controller ─────────────────────────────────────────────────────────
function openModal(task, currentUser, allUsers, onSave) {
  // Inject modal HTML
  const overlay = document.createElement("div");
  overlay.innerHTML = renderModal(task, currentUser, allUsers);
  document.body.appendChild(overlay.firstElementChild);

  const modal = document.getElementById("taskModal");
  const close = () => modal.remove();

  document.getElementById("closeModal").addEventListener("click", close);
  document.getElementById("cancelModal").addEventListener("click", close);
  modal.addEventListener("click", (e) => { if (e.target === modal) close(); });

  document.getElementById("taskForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const isAdmin = currentUser.role === "admin";
    const isNew   = !task;

    const data = {
      status:      document.getElementById("taskStatus").value,
      description: document.getElementById("taskDesc").value.trim()
    };
    if (isAdmin) {
      if (isNew || document.getElementById("taskTitle")) {
        data.title = document.getElementById("taskTitle").value.trim();
      }
      data.userId = Number(document.getElementById("taskUser").value);
    }

    await onSave(data);
    close();
  });
}

export default board;