(() => {
  const PREFIX = "marketlab-";
  const fileInput = document.getElementById("restore-file");
  const restoreButton = document.getElementById("restore-backup");
  const status = document.getElementById("backup-status");
  if (!fileInput || !restoreButton || !status) return;

  function collectData() {
    const data = {};
    for (let index = 0; index < localStorage.length; index++) {
      const key = localStorage.key(index);
      if (key && key.startsWith(PREFIX)) data[key] = localStorage.getItem(key);
    }
    return data;
  }

  document.getElementById("download-backup").addEventListener("click", () => {
    const backup = { app: "MarketLab", formatVersion: 1, exportedAt: new Date().toISOString(), data: collectData() };
    const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `marketlab-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
    status.textContent = "Backup downloaded. Keep the JSON file somewhere safe.";
  });

  fileInput.addEventListener("change", () => {
    restoreButton.disabled = !fileInput.files.length;
    status.textContent = fileInput.files.length ? `Selected: ${fileInput.files[0].name}` : "Choose a MarketLab backup JSON file.";
  });

  restoreButton.addEventListener("click", async () => {
    const file = fileInput.files[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (backup.app !== "MarketLab" || backup.formatVersion !== 1 || !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) {
        throw new Error("That file is not a supported MarketLab backup.");
      }
      const entries = Object.entries(backup.data).filter(([key, value]) => key.startsWith(PREFIX) && typeof value === "string");
      if (!entries.length) throw new Error("This backup contains no MarketLab data.");
      if (!window.confirm("Restoring replaces the MarketLab data saved in this browser. Continue?")) return;

      const previous = collectData();
      try {
        Object.keys(previous).forEach((key) => localStorage.removeItem(key));
        entries.forEach(([key, value]) => localStorage.setItem(key, value));
      } catch (error) {
        Object.keys(collectData()).forEach((key) => localStorage.removeItem(key));
        Object.entries(previous).forEach(([key, value]) => localStorage.setItem(key, value));
        throw error;
      }
      status.textContent = "Backup restored. Reloading MarketLab…";
      window.location.reload();
    } catch (error) {
      status.textContent = error.message || "Could not restore that backup file.";
    }
  });
})();
