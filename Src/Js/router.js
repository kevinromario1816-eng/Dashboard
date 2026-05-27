import board from "./Page/board.js";
import login from "./Page/login.js";
import { auth } from "./Auth.js";

const routes = {
  "/": login,
  "/board": board
};

export function router() {
  const path = window.location.pathname;

  // Protected routes — redirect to login if not authenticated
  if (path === "/board" && !auth.isLoggedIn()) {
    history.replaceState(null, "", "/");
    document.getElementById("app").innerHTML = login.render();
    login.mounted();
    return;
  }

  // Already logged in and trying to access login — go to board
  if (path === "/" && auth.isLoggedIn()) {
    history.replaceState(null, "", "/board");
    document.getElementById("app").innerHTML = board.render();
    board.mounted();
    return;
  }

  const page = routes[path] || login;
  document.getElementById("app").innerHTML = page.render();
  page.mounted();
}