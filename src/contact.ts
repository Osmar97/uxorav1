/** Checks the contact form, explains what is missing and sends the enquiry to worker/site.ts. */
import { validEmail } from "./content/enquiry";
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

export function startForm(form: HTMLFormElement) {
  const { nameError, emailError, failed, sending, lang } = form.dataset;
  const button = form.querySelector("button")!;
  const alert = form.querySelector<HTMLElement>(".form-failed")!;
  const sent = form.parentElement!.querySelector<HTMLElement>(".form-sent")!;
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const label = button.textContent;

  const check = (name: string, valid: boolean, message: string) => {
    const error = document.getElementById(`${name}-error`)!;
    error.textContent = valid ? "" : message;
    error.hidden = valid;
    input(name).setAttribute("aria-invalid", String(!valid));
    return valid;
  };
  const checks = {
    name: () => check("name", Boolean(input("name").value.trim()), nameError!),
    email: () => check("email", validEmail(input("email").value.trim()), emailError!),
  };
  // Once a mistake has been pointed out, the message goes away as soon as it is corrected.
  for (const name of ["name", "email"] as const) {
    input(name).addEventListener("input", () => input(name).getAttribute("aria-invalid") === "true" && checks[name]());
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.disabled) return;
    alert.textContent = "";
    const wrong = (["name", "email"] as const).filter((name) => !checks[name]());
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
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    } catch {
      alert.textContent = failed!;
    } finally {
      button.disabled = false;
      button.textContent = label;
    }
  });
}
