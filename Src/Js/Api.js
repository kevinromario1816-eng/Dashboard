// ─── API Service ─────────────────────────────────────────────────────────────
// All calls to json-server REST API.

const BASE = "http://localhost:3000";

export const api = {
  // ── Tasks ──────────────────────────────────────────────────────────────────
  async getTasks() {
    const res = await fetch(`${BASE}/tasks`);
    return res.json();
  },

  async getUsers() {
    const res = await fetch(`${BASE}/users`);
    return res.json();
  },

  async createTask(task) {
    const res = await fetch(`${BASE}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task)
    });
    return res.json();
  },

  async updateTask(id, changes) {
    const res = await fetch(`${BASE}/tasks/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(changes)
    });
    return res.json();
  },

  async deleteTask(id) {
    await fetch(`${BASE}/tasks/${id}`, { method: "DELETE" });
  }
};