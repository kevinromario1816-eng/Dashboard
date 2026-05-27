// ─── Auth Service ────────────────────────────────────────────────────────────
// Handles session storage and current user access across the app.

const SESSION_KEY = "riwiflow_session";
const API = "http://localhost:5500";

export const auth = {
  /** Attempt login against json-server. Returns user object or throws. */
  async login(email, password) {
    const res = await fetch(`${API}/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`);
    if (!res.ok) throw new Error("Server error");
    const users = await res.json();
    if (users.length === 0) throw new Error("Invalid credentials");
    const user = users[0];
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    return user;
  },

  /** Destroy session and redirect to login. */
  logout() {
    sessionStorage.removeItem(SESSION_KEY);
    history.pushState(null, "", "/");
    import("./router.js").then(({ router }) => router());
  },

  /** Return the current user object or null. */
  getUser() {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },

  /** Return true if a session exists. */
  isLoggedIn() {
    return !!this.getUser();
  },

  /** Return true if current user is admin. */
  isAdmin() {
    const user = this.getUser();
    return user?.role === "admin";
  }
};