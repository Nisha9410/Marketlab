const LEDGER_KEY = "marketlab-money-journal-v1";
let entries = loadEntries();
let editingId = null;
let spendingChartType = localStorage.getItem("marketlab-spending-chart") === "bar" ? "bar" : "pie";
const spendingPalette = ["#39866c", "#d6b84d", "#6e9fbd", "#d17a62", "#8d7bb5", "#70a99f", "#c79a5b", "#74905c", "#bc7189", "#75818b"];

function loadEntries() {
  try {
    const data = JSON.parse(localStorage.getItem(LEDGER_KEY) || "[]");
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}

function saveEntries() { localStorage.setItem(LEDGER_KEY, JSON.stringify(entries)); }

function localDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function rupees(amount) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
}

function monthKey(date = localDate()) { return date.slice(0, 7); }

function monthLabel(key) {
  return new Date(`${key}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function monthKeys() {
  return [...new Set([monthKey(), ...entries.map(entry => entry.date.slice(0, 7))])].sort((a, b) => b.localeCompare(a));
}

function renderSpendingBreakdown() {
  const host = document.getElementById("spending-breakdown");
  if (!host) return;
  const chosen = document.getElementById("summary-month").value || monthKey();
  const totals = {};
  entries.filter(entry => entry.type === "expense" && entry.date.startsWith(chosen))
    .forEach(entry => { totals[entry.category] = (totals[entry.category] || 0) + entry.amount; });
  const categories = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const total = categories.reduce((sum, [, amount]) => sum + amount, 0);
  document.getElementById("spending-period-label").textContent = `Expenses by category · ${monthLabel(chosen)} · Total ${rupees(total)}`;
  host.replaceChildren();
  if (!categories.length) {
    const empty = document.createElement("div");
    empty.className = "spending-empty";
    empty.textContent = "No expenses recorded for this month yet. Add an expense to see your breakdown.";
    host.append(empty);
    return;
  }

  if (spendingChartType === "pie") {
    const layout = document.createElement("div");
    layout.className = "spending-pie-layout";
    const pie = document.createElement("div");
    pie.className = "spending-pie";
    pie.setAttribute("role", "img");
    pie.setAttribute("aria-label", `Pie chart showing ${categories.length} spending categories totaling ${rupees(total)}`);
    let angle = 0;
    const slices = categories.map(([category, amount], index) => {
      const end = angle + amount / total * 360;
      const slice = `${spendingPalette[index % spendingPalette.length]} ${angle}deg ${end}deg`;
      angle = end;
      return slice;
    });
    pie.style.background = `conic-gradient(${slices.join(", ")})`;
    const legend = document.createElement("div");
    legend.className = "spending-legend";
    categories.forEach(([category, amount], index) => {
      const item = document.createElement("div");
      item.className = "spending-legend-item";
      const swatch = document.createElement("span");
      swatch.className = "spending-legend-swatch";
      swatch.style.background = spendingPalette[index % spendingPalette.length];
      const name = document.createElement("span");
      name.textContent = category;
      const value = document.createElement("strong");
      value.textContent = rupees(amount);
      const share = document.createElement("small");
      share.textContent = `${(amount / total * 100).toFixed(1)}% of expenses`;
      item.append(swatch, name, value, share);
      legend.append(item);
    });
    layout.append(pie, legend);
    host.append(layout);
    return;
  }

  const bars = document.createElement("div");
  bars.className = "spending-bars";
  const max = Math.max(...categories.map(([, amount]) => amount));
  categories.forEach(([category, amount], index) => {
    const row = document.createElement("div");
    row.className = "spending-bar-row";
    const name = document.createElement("span");
    name.className = "spending-bar-label";
    name.textContent = category;
    const track = document.createElement("div");
    track.className = "spending-bar-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", `${category}: ${rupees(amount)}, ${(amount / total * 100).toFixed(1)}% of expenses`);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", String(max));
    track.setAttribute("aria-valuenow", String(amount));
    const fill = document.createElement("div");
    fill.className = "spending-bar-fill";
    fill.style.width = `${amount / max * 100}%`;
    fill.style.background = spendingPalette[index % spendingPalette.length];
    track.append(fill);
    const value = document.createElement("span");
    value.className = "spending-bar-value";
    value.textContent = `${rupees(amount)} · ${(amount / total * 100).toFixed(1)}%`;
    row.append(name, track, value);
    bars.append(row);
  });
  host.append(bars);
}

function renderMonthlySummary() {
  const picker = document.getElementById("summary-month");
  if (!picker) return;
  const previous = picker.value;
  const keys = monthKeys();
  picker.replaceChildren(...keys.map(key => {
    const option = document.createElement("option");
    option.value = key;
    option.textContent = monthLabel(key);
    return option;
  }));
  picker.value = keys.includes(previous) ? previous : monthKey();

  const chosen = picker.value;
  const monthEntries = entries.filter(entry => entry.date.startsWith(chosen));
  const income = monthEntries.filter(entry => entry.type === "income").reduce((sum, entry) => sum + entry.amount, 0);
  const spent = monthEntries.filter(entry => entry.type === "expense").reduce((sum, entry) => sum + entry.amount, 0);
  const net = income - spent;
  const rate = income ? net / income * 100 : 0;
  const today = localDate();
  const current = monthKey();
  const [year, month] = chosen.split("-").map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const isPast = chosen < current;
  const isLastDay = chosen === current && Number(today.slice(-2)) === lastDay;

  const status = document.getElementById("monthly-summary-status");
  status.classList.toggle("closed", isPast || isLastDay);
  status.textContent = isPast ? "Month complete" : isLastDay ? "Month closes today" : `Month ends ${lastDay} ${new Date(year, month - 1, lastDay).toLocaleDateString("en-IN", { month: "short" })}`;
  document.getElementById("monthly-summary-note").textContent = isPast
    ? `Summary for ${monthLabel(chosen)}, based on journal entries dated in that month.`
    : isLastDay
      ? `Month-end summary for ${monthLabel(chosen)}. It updates as you record entries today.`
      : `Summary so far for ${monthLabel(chosen)}. Add or edit entries to update it.`;

  const items = [
    ["Income", rupees(income), "income-color"],
    ["Expenses", rupees(spent), "expense-color"],
    [net >= 0 ? "Net saved" : "Over income", rupees(Math.abs(net)), net >= 0 ? "income-color" : "expense-color"],
    ["Savings rate", income ? `${rate.toFixed(1)}%` : "—", ""]
  ];
  document.getElementById("monthly-saving-cards").replaceChildren(...items.map(([label, value, colour]) => {
    const card = document.createElement("article");
    const title = document.createElement("span");
    const amount = document.createElement("strong");
    title.textContent = label;
    amount.textContent = value;
    if (colour) amount.className = colour;
    card.append(title, amount);
    return card;
  }));
  renderSpendingBreakdown();
}

function renderLedger() {
  const period = document.getElementById("period-filter").value;
  const today = localDate();
  const month = today.slice(0, 7);
  const visible = entries.filter(entry => period === "today" ? entry.date === today : period === "month" ? entry.date.startsWith(month) : true)
    .sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created);
  const income = visible.filter(entry => entry.type === "income").reduce((sum, entry) => sum + entry.amount, 0);
  const spent = visible.filter(entry => entry.type === "expense").reduce((sum, entry) => sum + entry.amount, 0);
  document.getElementById("ledger-summary").innerHTML = `<article><span>Income</span><strong class="income-color">${rupees(income)}</strong></article><article><span>Spent</span><strong class="expense-color">${rupees(spent)}</strong></article><article><span>Net</span><strong>${rupees(income - spent)}</strong></article>`;

  const body = document.getElementById("entries-body");
  body.replaceChildren(...visible.map(entry => {
    const row = document.createElement("tr");
    const date = document.createElement("td");
    date.textContent = new Date(`${entry.date}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
    const type = document.createElement("td");
    type.textContent = entry.type === "income" ? "Income" : "Expense";
    type.className = entry.type === "income" ? "income-color" : "expense-color";
    const note = document.createElement("td");
    const category = document.createElement("strong");
    const description = document.createElement("small");
    category.textContent = entry.category;
    description.textContent = entry.note;
    note.append(category, description);
    const amount = document.createElement("td");
    amount.textContent = `${entry.type === "income" ? "+" : "−"}${rupees(entry.amount)}`;
    amount.className = type.className;
    const actions = document.createElement("td");
    const edit = document.createElement("button");
    const remove = document.createElement("button");
    edit.textContent = "Edit";
    remove.textContent = "Delete";
    edit.className = "ledger-action";
    remove.className = "ledger-action danger";
    edit.addEventListener("click", () => beginEdit(entry));
    remove.addEventListener("click", () => {
      entries = entries.filter(item => item.id !== entry.id);
      saveEntries();
      renderLedger();
    });
    actions.append(edit, remove);
    row.append(date, type, note, amount, actions);
    return row;
  }));
  document.getElementById("empty-ledger").hidden = visible.length > 0;
  renderMonthlySummary();
}

function resetForm() {
  editingId = null;
  document.getElementById("entry-form").reset();
  document.getElementById("entry-date").value = localDate();
  document.getElementById("form-heading").textContent = "Add income or spending";
  document.getElementById("save-entry").textContent = "Add entry";
  document.getElementById("cancel-edit").hidden = true;
}

function beginEdit(entry) {
  editingId = entry.id;
  document.getElementById("entry-date").value = entry.date;
  document.getElementById("entry-type").value = entry.type;
  document.getElementById("entry-category").value = entry.category;
  document.getElementById("entry-amount").value = entry.amount;
  document.getElementById("entry-note").value = entry.note;
  document.getElementById("form-heading").textContent = "Edit journal entry";
  document.getElementById("save-entry").textContent = "Save changes";
  document.getElementById("cancel-edit").hidden = false;
  document.getElementById("entry-amount").focus();
}

function exportLedger() {
  const rows = [["Date", "Type", "Category", "Note", "Amount (INR)"], ...entries.map(entry => [entry.date, entry.type, entry.category, entry.note, entry.amount])];
  const csv = rows.map(row => row.map(value => `"${String(value).replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "marketlab-money-journal.csv";
  link.click();
  URL.revokeObjectURL(url);
}

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("entry-date").value = localDate();
  document.getElementById("period-filter").addEventListener("change", renderLedger);
  document.getElementById("summary-month").addEventListener("change", renderMonthlySummary);
  document.querySelectorAll("[data-chart-type]").forEach(button => {
    button.classList.toggle("selected", button.dataset.chartType === spendingChartType);
    button.setAttribute("aria-pressed", String(button.dataset.chartType === spendingChartType));
    button.addEventListener("click", () => {
      spendingChartType = button.dataset.chartType;
      localStorage.setItem("marketlab-spending-chart", spendingChartType);
      document.querySelectorAll("[data-chart-type]").forEach(item => {
        item.classList.toggle("selected", item === button);
        item.setAttribute("aria-pressed", String(item === button));
      });
      renderSpendingBreakdown();
    });
  });
  document.getElementById("cancel-edit").addEventListener("click", resetForm);
  document.getElementById("entry-form").addEventListener("submit", event => {
    event.preventDefault();
    const item = {
      id: editingId || crypto.randomUUID(),
      date: document.getElementById("entry-date").value,
      type: document.getElementById("entry-type").value,
      category: document.getElementById("entry-category").value,
      amount: Number(document.getElementById("entry-amount").value),
      note: document.getElementById("entry-note").value.trim(),
      created: Date.now()
    };
    if (editingId) entries = entries.map(entry => entry.id === editingId ? { ...item, created: entry.created } : entry);
    else entries.push(item);
    saveEntries();
    resetForm();
    renderLedger();
  });
  document.getElementById("export-ledger").addEventListener("click", exportLedger);
  renderLedger();

  let observedDate = localDate();
  setInterval(() => {
    if (localDate() !== observedDate) {
      const priorMonth = observedDate.slice(0, 7);
      observedDate = localDate();
      const picker = document.getElementById("summary-month");
      if (picker.value === priorMonth && priorMonth !== monthKey()) picker.value = monthKey();
      renderLedger();
    }
  }, 60000);
});

window.addEventListener("storage", event => {
  if (event.key === LEDGER_KEY) {
    entries = loadEntries();
    renderLedger();
  }
});
