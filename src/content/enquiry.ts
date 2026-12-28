import type { Lang } from "./texts";

/** What a visitor leaves in the contact form. */
export interface NewEnquiry {
  name: string;
  email: string;
  phone: string;
  message: string;
  lang: Lang;
}
export interface Enquiry extends NewEnquiry {
  id: string;
  /** ISO date. */
  received: string;
  answered: boolean;
}

/** Refuses ? & and %, which could add hidden recipients to the email link in the admin page. */
export const validEmail = (email: string) => email.length <= 200 && /^[^\s@?&%]+@([^\s@?&%.]+\.)+[^\s@?&%.]{2,}$/.test(email);

/** Optional, so an empty one is fine. */
export const validPhone = (phone: string) => !phone || (/^[+\d\s()./-]+$/.test(phone) && phone.replace(/\D/g, "").length >= 9);

/** The number as wa.me needs it, with the country code. Nine digits without one are a Portuguese number. */
export function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "");
  if (phone.trim().startsWith("+")) return digits;
  if (digits.startsWith("00")) return digits.slice(2);
  return digits.length === 9 ? `351${digits}` : digits;
}

/** The enquiry if everything in it is in order. The server never trusts the form. */
export function readEnquiry(value: unknown): NewEnquiry | null {
  if (typeof value !== "object" || value === null) return null;
  const { name, email, phone = "", message = "", lang } = value as Record<string, unknown>;
  const text = (v: unknown, longest: number): v is string => typeof v === "string" && v.length <= longest;
  if (!text(name, 100) || !name.trim() || !text(email, 200) || !validEmail(email)) return null;
  if (!text(phone, 30) || !text(message, 2000) || (lang !== "pt" && lang !== "en")) return null;
  return { name: name.trim(), email, phone, message, lang };
}
