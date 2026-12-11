(() => {
  const THEME_KEY = "marketlab-night-mode-v1";
  const APP_URL = new URL("./", window.location.href).href;
  const dark = localStorage.getItem(THEME_KEY) === "dark";
  if (dark) document.body.classList.add("theme-dark");

  const header = document.querySelector(".topbar");
  if (!header) return;
  const actions = document.createElement("div");
  actions.className = "site-actions";

  const themeButton = document.createElement("button");
  themeButton.type = "button";
  themeButton.className = "site-action";
  themeButton.textContent = dark ? "☀" : "☾";
  themeButton.title = dark ? "Switch to day mode" : "Switch to night mode";
  themeButton.setAttribute("aria-label", themeButton.title);
  themeButton.setAttribute("aria-pressed", String(dark));
  themeButton.addEventListener("click", () => {
    const enabled = document.body.classList.toggle("theme-dark");
    localStorage.setItem(THEME_KEY, enabled ? "dark" : "light");
    themeButton.textContent = enabled ? "☀" : "☾";
    themeButton.title = enabled ? "Switch to day mode" : "Switch to night mode";
    themeButton.setAttribute("aria-label", themeButton.title);
    themeButton.setAttribute("aria-pressed", String(enabled));
  });

  const shareButton = document.createElement("button");
  shareButton.type = "button";
  shareButton.className = "site-action";
  shareButton.textContent = "↗";
  shareButton.title = "Share MarketLab with friends";
  shareButton.setAttribute("aria-label", shareButton.title);

  const toast = document.createElement("div");
  toast.className = "share-toast";
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-live", "polite");
  document.body.append(toast);
  let toastTimer;
  function announce(message) {
    toast.textContent = message;
    toast.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("visible"), 3200);
  }

  shareButton.addEventListener("click", async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "MarketLab", text: "Try this interactive money learning app", url: APP_URL });
        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(APP_URL);
      announce("Website link copied. Share it with your friends!");
    } catch {
      window.prompt("Copy and share the MarketLab link:", APP_URL);
    }
  });

  actions.append(themeButton, shareButton);
  header.insertBefore(actions, header.querySelector(".profile"));

  const footer = document.querySelector("footer");
  if (footer && !footer.querySelector(".site-help-link")) {
    const helpLink = document.createElement("a");
    helpLink.className = "site-help-link";
    helpLink.href = "help.html";
    helpLink.textContent = "Demo guide · Backup & restore";
    footer.append(helpLink);
  }
})();
