/** Checks the contact form, explains what is missing and sends the enquiry to worker/site.ts. */
import { validEmail, validPhone } from "./content/enquiry";
import { preview } from "./content/site";

class Refused extends Error {
  constructor(readonly status: number) {
    super(`Enquiry not saved: ${status}`);
  }
}

async function save(enquiry: Record<string, string>) {
  // The preview has no server: it only shows what the visitor would see.
  if (preview) return new Promise((done) => setTimeout(done, 600));
  const response = await fetch("/api/enquiries", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(enquiry),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Refused(response.status);
}

/** An unfinished form survives a refresh, only in this tab. Where the browser refuses to keep it, the form still works. */
const DRAFT = "enquiry";
const fields = ["name", "email", "phone", "message"];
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
  const long = form.querySelector<HTMLElement>(".message-long")!;
  const failed = form.querySelector<HTMLElement>(".form-failed")!;
  const sent = form.parentElement!.querySelector<HTMLElement>(".form-sent")!;
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
  const label = button.textContent;

  const draft = kept();
  for (const name of fields) if (draft[name]) input(name).value = draft[name];
  // The place of the choice, because its text is different in the other language.
  const needs = [...form.querySelectorAll<HTMLInputElement>('[name="need"]')];
  if (draft.need && needs[Number(draft.need)]) needs[Number(draft.need)].checked = true;
  const saveDraft = () => {
    const need = needs.findIndex((choice) => choice.checked);
    keep({ ...Object.fromEntries(fields.map((name) => [name, input(name).value])), need: need < 0 ? "" : String(need) });
  };
  const checkLength = () => {
    long.hidden = input("message").value.length < 1800;
  };
  checkLength();
  form.addEventListener("input", () => {
    saveDraft();
    checkLength();
  });

  const showForm = () => {
    sent.hidden = true;
    form.hidden = false;
  };
  sent.querySelector("button")!.addEventListener("click", () => {
    showForm();
    input("name").focus();
  });
  // The link of a service goes straight to the form and chooses it there too.
  for (const link of document.querySelectorAll<HTMLAnchorElement>("[data-need]")) {
    link.href = `#${form.parentElement!.id}`;
    link.addEventListener("click", () => {
      showForm();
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
  // What was written is checked when leaving the field. An empty one can wait until the form is sent.
  for (const name of checked) input(name).addEventListener("change", () => input(name).value.trim() && checks[name]());
  // Once a mistake has been pointed out, the message goes away as soon as it is corrected.
  for (const name of checked) {
    input(name).addEventListener("input", () => input(name).getAttribute("aria-invalid") === "true" && checks[name]());
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (button.ariaDisabled === "true") return;
    failed.hidden = true;
    const wrong = checked.filter((name) => !checks[name]());
    if (wrong.length) return input(wrong[0]).focus();

    // Not `disabled`, which would take the keyboard focus away.
    button.ariaDisabled = "true";
    button.textContent = sending!;
    const value = (name: string) => input(name).value.trim();
    const email = value("email");
    try {
      if (!value("website")) {
        // The choice is kept as the first line of the message, so the database stays as it is.
        const need = value("need") && `${form.querySelector("legend")!.textContent!.replace(/ \([^)]*\)$/, "")} ${value("need")}`;
        const message = [need, value("message")].filter(Boolean).join("\n");
        await save({ name: value("name"), email, phone: value("phone"), message, lang: lang! });
      }
      keep(null);
      form.reset();
      checkLength();
      sent.querySelector(".sent-to")!.textContent = email;
      form.hidden = true;
      sent.hidden = false;
      sent.focus();
    } catch (error) {
      // When the site refuses it, such as after too many in one hour, trying again doesn't help.
      const refused = error instanceof Refused && error.status < 500;
      failed.querySelector("span")!.textContent = (refused ? form.dataset.refused : form.dataset.failed)!;
      failed.hidden = false;
      failed.scrollIntoView({ block: "nearest" });
    } finally {
      button.ariaDisabled = null;
      button.textContent = label;
    }
  });
}
