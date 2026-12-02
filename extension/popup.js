const toggle = document.querySelector("#enabled");
const status = document.querySelector("#status");
const error = document.querySelector("#error");

function render(enabled) {
  toggle.checked = enabled;
  status.textContent = enabled ? "On · Feed hidden" : "Off · Feed visible";
}

function showError() {
  error.textContent = "Couldn't save your setting. Close this popup and try again.";
  error.hidden = false;
}

chrome.storage.local.get({ enabled: true }).then(({ enabled }) => {
  render(enabled !== false);
  toggle.disabled = false;
}).catch(showError);

toggle.addEventListener("change", async () => {
  const enabled = toggle.checked;
  toggle.disabled = true;
  error.hidden = true;
  try {
    await chrome.storage.local.set({ enabled });
    render(enabled);
  } catch {
    render(!enabled);
    showError();
  } finally {
    toggle.disabled = false;
  }
});
