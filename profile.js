(() => {
  const KEY = "marketlab-profile-v1";
  let profile = { name: "Alex Morgan", birthday: "" };
  try { profile = { ...profile, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch {}

  const style = document.createElement("style");
  style.textContent = `#profile-edit{margin-left:8px;padding:5px 8px;border:1px solid #ffffff44;border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:10px;cursor:pointer}#profile-modal{position:fixed;inset:0;z-index:150;display:none;place-items:center;padding:16px;background:#10251f99}#profile-modal.open{display:grid}.profile-dialog{width:min(390px,100%);padding:22px;border-radius:12px;background:#fffefa;color:#18372f;box-shadow:0 18px 55px #0003;font:14px system-ui,sans-serif}.profile-dialog h2{margin:0 0 5px;font-size:20px}.profile-dialog p{margin:0 0 16px;color:#68766d;font-size:12px;line-height:1.5}.profile-dialog label{display:block;margin:12px 0;color:#506257;font-size:12px}.profile-dialog input{display:block;box-sizing:border-box;width:100%;margin-top:6px;padding:10px;border:1px solid #dce3d9;border-radius:6px;font:inherit}.profile-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:18px}.profile-actions button{padding:9px 13px;border:1px solid #dce3d9;border-radius:6px;background:white;color:#18372f;cursor:pointer}.profile-actions button[type=submit]{border-color:#d4ed72;background:#d4ed72;font-weight:700}.profile-status{min-height:17px;color:#a94e40;font-size:11px}`;
  document.head.append(style);

  const headerProfile = document.querySelector(".profile");
  if (!headerProfile) return;
  const avatar = headerProfile.querySelector(".avatar");
  const details = headerProfile.querySelector(":scope > span:not(.avatar)");
  if (!details) return;
  const nameText = [...details.childNodes].find(node => node.nodeType === Node.TEXT_NODE);
  const edit = document.createElement("button");
  edit.id = "profile-edit";
  edit.type = "button";
  edit.textContent = "Edit profile";
  edit.setAttribute("aria-haspopup", "dialog");
  headerProfile.append(edit);

  const modal = document.createElement("div");
  modal.id = "profile-modal";
  modal.innerHTML = `<section class="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title"><h2 id="profile-title">Your profile</h2><p>Your name and birthday are saved only in this browser on this device.</p><form id="profile-form"><label for="profile-name-input">Name<input id="profile-name-input" name="name" maxlength="50" required></label><label for="profile-birthday-input">Birthday<input id="profile-birthday-input" name="birthday" type="date"></label><div class="profile-status" id="profile-status" aria-live="polite"></div><div class="profile-actions"><button type="button" id="profile-cancel">Cancel</button><button type="submit">Save details</button></div></form></section>`;
  document.body.append(modal);
  const nameInput = modal.querySelector("#profile-name-input");
  const birthdayInput = modal.querySelector("#profile-birthday-input");
  const today = new Date();
  birthdayInput.max = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  function renderProfile() {
    const safeName = (profile.name || "").trim() || "MarketLab learner";
    if (nameText) nameText.textContent = `${safeName} `;
    if (avatar) avatar.textContent = safeName.charAt(0).toUpperCase();
    details.querySelector("small").textContent = profile.birthday ? `Birthday · ${new Date(`${profile.birthday}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}` : "Practice account";
  }

  function close() { modal.classList.remove("open"); edit.focus(); }
  edit.addEventListener("click", () => {
    nameInput.value = profile.name || "";
    birthdayInput.value = profile.birthday || "";
    modal.querySelector("#profile-status").textContent = "";
    modal.classList.add("open");
    nameInput.focus();
  });
  modal.querySelector("#profile-cancel").addEventListener("click", close);
  modal.addEventListener("click", event => { if (event.target === modal) close(); });
  modal.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
  modal.querySelector("#profile-form").addEventListener("submit", event => {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) { modal.querySelector("#profile-status").textContent = "Enter a name to save."; return; }
    profile = { name, birthday: birthdayInput.value };
    localStorage.setItem(KEY, JSON.stringify(profile));
    renderProfile();
    close();
  });
  renderProfile();
})();
