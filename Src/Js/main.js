import { router } from "./router.js";

document.addEventListener("DOMContentLoaded", () => {
  router();

  // Intercept data-link clicks for SPA navigation
  document.body.addEventListener("click", (e) => {
    const link = e.target.closest("[data-link]");
    if (link) {
      e.preventDefault();
      history.pushState(null, "", link.href);
      router();
    }
  });
});

window.addEventListener("popstate", router);