import type { Texts } from "./texts";

export type Path = (string | number)[];
/** Texts changed in the admin page, by their place in the texts: {"services.items.0.title": "Sites"}. */
export type Changes = Record<string, string>;

/** Every text inside a value, with the way to reach it. */
export function leaves(value: unknown, path: Path = []): [Path, string][] {
  if (typeof value === "string") return [[path, value]];
  return Object.entries(value as object).flatMap(([key, v]) => leaves(v, [...path, Array.isArray(value) ? Number(key) : key]));
}

/** A copy of the value with one text replaced. */
export function withText<T>(value: T, [step, ...rest]: Path, text: string): T {
  if (step === undefined) return text as T;
  const copy = (Array.isArray(value) ? [...value] : { ...value }) as Record<string | number, unknown>;
  copy[step] = withText(copy[step], rest, text);
  return copy as T;
}

/** Applies the changes to the original texts. A change to a text that no longer exists is left out. */
export const withChanges = (original: Texts, changes: Changes) =>
  leaves(original).reduce((texts, [path]) => {
    const text = changes[path.join(".")];
    return typeof text === "string" && text.trim() ? withText(texts, path, text) : texts;
  }, original);

/** The changes sent by the admin page, if every one is a text for a place that exists. */
export function readChanges(original: Texts, value: unknown): Changes | null {
  if (typeof value !== "object" || value === null) return null;
  const places = new Set(leaves(original).map(([path]) => path.join(".")));
  const fits = ([place, text]: [string, unknown]) => places.has(place) && typeof text === "string" && text.trim() !== "" && text.length <= 5000;
  return Object.entries(value).every(fits) ? (value as Changes) : null;
}

// A template is a finished page with marks where the texts go, so the server can put in the current ones.
const START = "\uE000";
const END = "\uE001";
export const textsAsMarks = (original: Texts) =>
  leaves(original).reduce((texts, [path]) => withText(texts, path, START + path.join(".") + END), original);

const escapes: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#x27;" };
export function fillTemplate(html: string, texts: Texts) {
  const byPlace = new Map(leaves(texts).map(([path, text]) => [path.join("."), text]));
  return html.replace(new RegExp(`${START}([^${END}]+)${END}`, "g"), (_, place) => byPlace.get(place)!.replace(/[&<>"']/g, (c) => escapes[c]));
}

/** Only what differs from the original, so later corrections in the code still reach the other texts. */
export function changesBetween(original: Texts, edited: Texts): Changes {
  const before = new Map(leaves(original).map(([path, text]) => [path.join("."), text]));
  return Object.fromEntries(
    leaves(edited)
      .map(([path, text]) => [path.join("."), text])
      .filter(([place, text]) => before.get(place) !== text),
  );
}
