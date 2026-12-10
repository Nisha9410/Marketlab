const scamScenarios = [
  { message: "A caller says they are helping you receive a refund. They ask you to enter your UPI PIN to collect it.", choices: ["Enter the PIN so the refund can arrive", "Stop and verify using the official payment app or bank contact"], safe: 1, explanation: "A UPI PIN authorizes a payment. Don’t enter it to receive money or share it with a caller. Verify independently." },
  { message: "A message says your bank account will be blocked in 10 minutes unless you open a shortened link and update KYC.", choices: ["Open the link quickly", "Ignore the link and check through the bank’s official app or website"], safe: 1, explanation: "Urgency and unexpected links are warning signs. Open the official app yourself or contact the bank using details you find independently." },
  { message: "A social media account promises guaranteed high returns if you send money today and keep the offer secret.", choices: ["Pause, don’t send money, and discuss it with a trusted adult", "Send a small amount to test the offer"], safe: 0, explanation: "Guaranteed returns, pressure, secrecy, and requests to transfer money are major red flags. A small test payment can still be lost." },
  { message: "Someone claiming to be support asks you to read out a one-time code that just arrived on your phone.", choices: ["Read it out so support can verify me", "Keep it private and contact support through the official app"], safe: 1, explanation: "One-time codes can let someone access an account or approve an action. Keep them private, including from callers claiming to be support." }
];
let scenarioIndex = 0;
const answered = new Map();

function renderScenario() {
  const item = scamScenarios[scenarioIndex];
  document.getElementById("scenario-title").textContent = `Scenario ${scenarioIndex + 1} of ${scamScenarios.length}`;
  document.getElementById("scenario-message").textContent = item.message;
  document.getElementById("scenario-feedback").textContent = answered.has(scenarioIndex) ? item.explanation : "Choose an action to reveal the safety tip.";
  document.getElementById("scenario-score").textContent = `${[...answered.values()].filter(Boolean).length} / ${answered.size}`;
  document.getElementById("scenario-back").disabled = scenarioIndex === 0;
  const next = document.getElementById("scenario-next");
  next.disabled = !answered.has(scenarioIndex);
  next.textContent = scenarioIndex === scamScenarios.length - 1 ? "Finish practice ✓" : "Next situation →";
  const options = document.getElementById("scenario-options");
  options.replaceChildren(...item.choices.map((choice, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "scenario-option";
    button.textContent = choice;
    if (answered.has(scenarioIndex)) {
      button.disabled = true;
      if (index === item.safe) button.classList.add("safe-choice");
      else if (answered.get(scenarioIndex) === false && index === item.choices.findIndex((_, i) => i !== item.safe)) button.classList.add("unsafe-choice");
    }
    button.addEventListener("click", () => {
      if (answered.has(scenarioIndex)) return;
      answered.set(scenarioIndex, index === item.safe);
      renderScenario();
      document.getElementById("scenario-feedback").textContent = `${index === item.safe ? "Good choice. " : "That choice could put you at risk. "}${item.explanation}`;
    });
    return button;
  }));
}

document.addEventListener("DOMContentLoaded", () => {
  renderScenario();
  document.getElementById("scenario-back").addEventListener("click", () => { if (scenarioIndex > 0) scenarioIndex--; renderScenario(); });
  document.getElementById("scenario-next").addEventListener("click", () => {
    if (scenarioIndex < scamScenarios.length - 1) { scenarioIndex++; renderScenario(); return; }
    scenarioIndex = 0;
    answered.clear();
    renderScenario();
    document.getElementById("scenario-feedback").textContent = "Practice reset. Try the scenarios again and look for urgency, secrecy, unexpected links, and requests for private codes.";
  });
  const checks = [...document.querySelectorAll("#safety-checklist input")];
  checks.forEach(check => check.addEventListener("change", () => {
    const complete = checks.filter(item => item.checked).length;
    document.getElementById("checklist-progress").textContent = `${complete} of ${checks.length} checked${complete === checks.length ? " · Great safety habits!" : ""}`;
  }));
});
