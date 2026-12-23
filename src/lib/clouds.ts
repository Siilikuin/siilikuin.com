/** Makes the button stop and start the clouds, and remember it on this device. */
export function setUpCloudToggle(button: HTMLButtonElement) {
  const root = document.documentElement;

  const show = () => {
    button.textContent = root.dataset.clouds ? "Let the clouds drift" : "Pause the clouds";
  };

  button.addEventListener("click", () => {
    const pause = !root.dataset.clouds;
    if (pause) root.dataset.clouds = "paused";
    else delete root.dataset.clouds;
    try {
      if (pause) localStorage.setItem("clouds", "paused");
      else localStorage.removeItem("clouds");
    } catch {
      // Storage can be blocked; the button still works on this page.
    }
    show();
  });
  show();
}
