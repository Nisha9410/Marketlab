(() => {
  const KEY = "marketlab-accent-color-v1";
  const CUSTOM_KEY = "marketlab-custom-colors-v1";
  const DEFAULT_COLOR = "#ff7043";
  const colorVars = {
    "--ml-page": ["--ml-page", "--ml-dark-page"],
    "--ml-surface": ["--ml-surface", "--ml-surface-alt", "--ml-dark-surface", "--ml-dark-alt"],
    "--ml-header": ["--ml-header"],
    "--ml-text": ["--ml-text"],
    "--ml-border": ["--ml-border", "--ml-dark-border"]
  };
  const colors = [
    ["Black", "#000000"], ["Charcoal", "#333333"], ["Gray", "#666666"], ["Silver", "#999999"], ["Light gray", "#cccccc"], ["White", "#ffffff"], ["Brown", "#795548"], ["Sienna", "#a0522d"],
    ["Deep maroon", "#4e0000"], ["Burgundy", "#800000"], ["Crimson", "#c62828"], ["Red", "#f44336"], ["Coral", "#ff7043"], ["Orange", "#ff9800"], ["Amber", "#ffc107"], ["Yellow", "#ffeb3b"],
    ["Olive", "#827717"], ["Mustard", "#9e9d24"], ["Lime", "#cddc39"], ["Leaf green", "#8bc34a"], ["Green", "#4caf50"], ["Forest green", "#2e7d32"], ["Pine", "#1b5e20"], ["Mint", "#a5d6a7"],
    ["Deep teal", "#004d40"], ["Teal", "#00695c"], ["Jade", "#00897b"], ["Turquoise", "#009688"], ["Seafoam", "#4db6ac"], ["Pale teal", "#80cbc4"], ["Cyan", "#00acc1"], ["Ice blue", "#80deea"],
    ["Deep blue", "#0d47a1"], ["Blue", "#1976d2"], ["Sky blue", "#42a5f5"], ["Pale blue", "#90caf9"], ["Indigo", "#303f9f"], ["Violet", "#673ab7"], ["Purple", "#9c27b0"], ["Pink", "#e91e63"]
  ];
  const parse = (hex) => hex.slice(1).match(/.{2}/g).map((v) => parseInt(v, 16));
  const hex = (rgb) => `#${rgb.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")}`;
  const luminance = (rgb) => rgb.map((v) => v / 255).map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (a, b) => {
    const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (light + 0.05) / (dark + 0.05);
  };
  const blend = (rgb, target, amount) => rgb.map((v, i) => v + (target[i] - v) * amount);
  const readable = (color, background) => {
    const target = contrast([255, 255, 255], background) >= contrast([25, 50, 71], background) ? [255, 255, 255] : [25, 50, 71];
    return hex(target);
  };
  const adjust = (color, background, toward, minimum = 4.5) => {
    let value = color;
    for (let step = 0; step <= 20 && contrast(value, background) < minimum; step++) value = blend(color, toward, step / 20);
    return hex(value);
  };
  function apply(color) {
    const rgb = parse(color);
    const root = document.documentElement.style;
    const navy = [22, 54, 78];
    const night = [16, 26, 33];
    const header = parse(adjust(rgb, [255, 255, 255], navy));
    root.setProperty("--ml-accent", color);
    root.setProperty("--ml-accent-ink", readable(rgb, rgb));
    root.setProperty("--ml-accent-text", adjust(rgb, [242, 247, 250], [0, 0, 0]));
    root.setProperty("--ml-accent-on-dark", adjust(rgb, header, [255, 255, 255]));
    root.setProperty("--ml-accent-soft", hex(blend(rgb, [255, 255, 255], 0.84)));
    root.setProperty("--ml-page", hex(blend(rgb, [255, 255, 255], 0.90)));
    root.setProperty("--ml-surface", hex(blend(rgb, [255, 255, 255], 0.94)));
    root.setProperty("--ml-surface-alt", hex(blend(rgb, [255, 255, 255], 0.86)));
    root.setProperty("--ml-border", hex(blend(rgb, [211, 224, 232], 0.68)));
    root.setProperty("--ml-header", hex(header));
    root.setProperty("--ml-header-soft", hex(blend(header, rgb, 0.25)));
    const headerInk = parse(readable(header, header));
    root.setProperty("--ml-header-text", hex(headerInk));
    root.setProperty("--ml-header-muted", hex(blend(headerInk, header, 0.30)));
    root.setProperty("--ml-dark-page", hex(blend(night, rgb, 0.14)));
    root.setProperty("--ml-dark-surface", hex(blend([27, 43, 53], rgb, 0.18)));
    root.setProperty("--ml-dark-alt", hex(blend([32, 47, 57], rgb, 0.22)));
    root.setProperty("--ml-dark-border", hex(blend([58, 83, 96], rgb, 0.42)));
  }

  const saved = localStorage.getItem(KEY);
  const selected = colors.some((item) => item[1] === saved) ? saved : DEFAULT_COLOR;
  localStorage.setItem(KEY, selected);
  apply(selected);
  let custom = {};
  try { custom = JSON.parse(localStorage.getItem(CUSTOM_KEY) || "{}"); } catch { custom = {}; }
  Object.entries(custom).forEach(([variable, value]) => {
    if (colorVars[variable] && /^#[\da-f]{6}$/i.test(value)) {
      colorVars[variable].forEach((name) => document.documentElement.style.setProperty(name, value));
      if (variable === "--ml-header") {
        const rgb = parse(value);
        const ink = parse(readable(rgb, rgb));
        document.documentElement.style.setProperty("--ml-header-text", hex(ink));
        document.documentElement.style.setProperty("--ml-header-muted", hex(blend(ink, rgb, 0.30)));
        document.documentElement.style.setProperty("--ml-header-soft", hex(blend(rgb, parse(selected), 0.25)));
      }
    }
  });
  const actions = document.querySelector(".site-actions");
  if (!actions) return;
  const trigger = document.createElement("button");
  trigger.type = "button";
  trigger.className = "site-action palette-trigger";
  trigger.textContent = "▦";
  trigger.title = "Choose a color palette";
  trigger.setAttribute("aria-label", trigger.title);
  trigger.setAttribute("aria-expanded", "false");

  const popover = document.createElement("section");
  popover.className = "palette-popover";
  popover.hidden = true;
  popover.setAttribute("aria-label", "40 color palette");
  const heading = document.createElement("div");
  heading.className = "palette-heading";
  heading.innerHTML = '<strong>Choose your theme</strong><span>40 colors · whole app</span>';
  const grid = document.createElement("div");
  grid.className = "palette-grid";
  colors.forEach(([name, value]) => {
    const swatch = document.createElement("button");
    swatch.type = "button";
    swatch.className = "palette-swatch";
    swatch.style.setProperty("--swatch", value);
    swatch.title = `${name} (${value})`;
    swatch.setAttribute("aria-label", `${name}, ${value}`);
    swatch.setAttribute("aria-pressed", String(value === selected));
    if (value === selected) swatch.classList.add("selected");
    swatch.addEventListener("click", () => {
      localStorage.setItem(KEY, value);
      localStorage.removeItem(CUSTOM_KEY);
      custom = {};
      apply(value);
      colorInputs.forEach(({ variable, input }) => {
        input.value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
      });
      grid.querySelectorAll(".palette-swatch").forEach((button) => {
        const active = button.title.endsWith(`(${value})`);
        button.classList.toggle("selected", active);
        button.setAttribute("aria-pressed", String(active));
      });
      close();
    });
    grid.append(swatch);
  });
  const customizer = document.createElement("div");
  customizer.className = "palette-customizer";
  const customizerTitle = document.createElement("strong");
  customizerTitle.textContent = "Customize individual colors";
  customizer.append(customizerTitle);
  const colorInputs = [];
  [
    ["Page background", "--ml-page"], ["Cards and panels", "--ml-surface"],
    ["Header and footer", "--ml-header"], ["Text", "--ml-text"], ["Borders", "--ml-border"]
  ].forEach(([label, variable]) => {
    const row = document.createElement("label");
    row.className = "palette-color-row";
    row.append(document.createTextNode(label));
    const input = document.createElement("input");
    input.type = "color";
    input.value = getComputedStyle(document.documentElement).getPropertyValue(variable).trim() || "#ffffff";
    input.setAttribute("aria-label", label);
    input.addEventListener("input", () => {
      colorVars[variable].forEach((name) => document.documentElement.style.setProperty(name, input.value));
      custom[variable] = input.value;
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom));
      if (variable === "--ml-header") {
        const rgb = parse(input.value);
        const ink = parse(readable(rgb, rgb));
        document.documentElement.style.setProperty("--ml-header-text", hex(ink));
        document.documentElement.style.setProperty("--ml-header-muted", hex(blend(ink, rgb, 0.30)));
        document.documentElement.style.setProperty("--ml-header-soft", hex(blend(rgb, parse(selected), 0.25)));
      }
    });
    row.append(input);
    customizer.append(row);
    colorInputs.push({ variable, input });
  });
  popover.append(heading, grid, customizer);
  document.body.append(popover);
  function close() {
    popover.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
  }
  trigger.addEventListener("click", () => {
    const opening = popover.hidden;
    popover.hidden = !opening;
    trigger.setAttribute("aria-expanded", String(opening));
  });
  document.addEventListener("click", (event) => {
    if (!popover.hidden && !popover.contains(event.target) && !trigger.contains(event.target)) close();
  });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") close(); });
  actions.append(trigger);
})();
