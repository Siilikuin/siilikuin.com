import { unlock } from "./puzzle";
import type PrivateDetails from "./private-details.json";

const MESSAGE_MS = 2000;

/** The <contact-details> element: see components/ContactDetails.astro. */
export class ContactDetails extends HTMLElement {
  #messageTimer = 0;

  #part(name: string) {
    return this.querySelector<HTMLElement>(`[data-${name}]`)!;
  }

  #link(name: string) {
    return this.querySelector<HTMLAnchorElement>(`a[data-${name}]`)!;
  }

  connectedCallback() {
    // Without JavaScript or Web Crypto, the written-out hint stays instead.
    const { crypto } = globalThis as { crypto?: Partial<Crypto> };
    if (!crypto?.subtle) return;
    this.#part("fallback").hidden = true;
    this.#part("locked").hidden = false;
    this.#part("show").addEventListener("click", () => void this.#reveal());
    this.#part("copy").addEventListener("click", () => void this.#copy());
  }

  async #reveal() {
    const show = this.#part("show");
    if (show.getAttribute("aria-disabled")) return;
    // Not `disabled`, which would drop the keyboard focus.
    show.setAttribute("aria-disabled", "true");
    this.#part("status").textContent = this.dataset.working!;
    try {
      const { salt, iv, data } = this.dataset;
      const text = await unlock({ salt: salt!, iv: iv!, data: data! });
      const details = JSON.parse(text) as typeof PrivateDetails;
      const email = this.#link("email");
      email.href = `mailto:${details.email}`;
      email.textContent = details.email;
      this.#link("calendly").href = details.calendly;
      this.#part("business-id").textContent = details.businessId;
      this.#part("details").hidden = false;
      this.#part("details").focus();
    } catch {
      this.#part("fallback").hidden = false;
    }
    this.#part("locked").hidden = true;
    this.#part("status").textContent = "";
  }

  async #copy() {
    const { copied, copyFailed } = this.dataset;
    const status = this.#part("copy-status");
    let message = copied!;
    try {
      await navigator.clipboard.writeText(this.#part("email").textContent);
    } catch {
      message = copyFailed!;
    }
    clearTimeout(this.#messageTimer);
    status.textContent = message;
    this.#messageTimer = window.setTimeout(() => (status.textContent = ""), MESSAGE_MS);
  }
}
