/** Checks the contact form, explains what is missing and sends the enquiry to worker/site.ts. */
import { validEmail, validPhone } from "./content/enquiry";
import { preview } from "./content/site";

async function save(enquiry: Record<string, string>) {
  // The preview has no server: it only shows what the visitor would see.
  if (preview) return new Promise((done) => setTimeout(done, 600));
  const response = await fetch("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(enquiry),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Enquiry not saved: ${response.status}`);
}

/** An unfinished form survives a refresh, only in this tab. Where the browser refuses to keep it, the form still works. */
const DRAFT = "enquiry";
const fields = ["name", "email", "phone", "need", "message"];
function keep(draft: Record<string, string> | null) {
  try {
    if (draft) sessionStorage.setItem(DRAFT, JSON.stringify(draft));
    else sessionStorage.removeItem(DRAFT);
  } catch {
    // Nothing to do.
  }
}
function kept(): Record<string, string> {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT) ?? "{}");
  } catch {
    return {};
  }
}

export function startForm(form: HTMLFormElement) {
  const { nameError, emailError, phoneError, sending, lang } = form.dataset;
  const button = form.querySelector("button")!;
  const failed = form.querySelector<HTMLElement>(".form-failed")!;
  const sent = form.parentElement!.querySelector<HTMLElement>(".form-sent")!;
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const label = button.textContent;

  const draft = kept();
  for (const name of fields) if (draft[name]) input(name).value = draft[name];
  const saveDraft = () => keep(Object.fromEntries(fields.map((name) => [name, input(name).value])));
  form.addEventListener("input", saveDraft);
  // The link of a service chooses it in the form too.
  const needs = form.querySelectorAll<HTMLInputElement>('[name="need"]');
  for (const link of document.querySelectorAll<HTMLElement>("[data-need]")) {
    link.addEventListener("click", () => {
      needs[Number(link.dataset.need)].checked = true;
      saveDraft();
    });
  }

  const check = (name: string, valid: boolean, message: string) => {
    const error = document.getElementById(`${name}-error`)!;
    error.querySelector("span")!.textContent = valid ? "" : message;
    error.hidden = valid;
    input(name).setAttribute("aria-invalid", String(!valid));
    return valid;
  };
  const checks = {
    name: () => check("name", Boolean(input("name").value.trim()), nameError!),
    email: () => check("email", validEmail(input("email").value.trim()), emailError!),
    phone: () => check("phone", validPhone(input("phone").value.trim()), phoneError!),
  };
  const checked = ["name", "email", "phone"] as const;
  // Once a mistake has been pointed out, the message goes away as soon as it is corrected.
  for (const name of checked) {
    input(name).addEventListener("input", () => input(name).getAttribute("aria-invalid") === "true" && checks[name]());
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    failed.hidden = true;
    const wrong = checked.filter((name) => !checks[name]());
    if (wrong.length) return input(wrong[0]).focus();

    button.disabled = true;
    button.textContent = sending!;
    try {
      const value = (name: string) => input(name).value.trim();
      if (!value("website")) {
        // The choice is kept as the first line of the message, so the database stays as it is.
        const need = value("need") && `${form.querySelector("legend")!.textContent} ${value("need")}`;
        const message = [need, value("message")].filter(Boolean).join("\n");
        await save({ name: value("name"), email: value("email"), phone: value("phone"), message, lang: lang! });
      }
      keep(null);
      sent.querySelector(".sent-to")!.textContent = value("email");
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    } catch {
      failed.hidden = false;
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
