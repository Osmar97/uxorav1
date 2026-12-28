import type { Texts } from "./texts";

export type Path = (string | number)[];
/** New texts by their place in the texts: {"services.items.0.title": "Sites"}. */
export type Edits = Record<string, string>;
/** Edits as they are saved, with the text of the code that each one replaces. Those saved before 2026-12-28 are only the new text. */
export type Changes = Record<string, string | { original: string; text: string }>;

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

/** Applies the changes to the original texts. A change is left out when the code no longer has the text it replaces in that place. */
export const withChanges = (original: Texts, changes: Changes) =>
  leaves(original).reduce((texts, [path, before]) => {
    const change = changes[path.join(".")];
    const text = typeof change === "object" ? change.original === before && change.text : change;
    return text && text.trim() ? withText(texts, path, text) : texts;
  }, original);

/** Adds edits to the saved changes. An edit that goes back to the text of the code removes the change. */
export const mergeChanges = (saved: Changes, edits: Changes): Changes =>
  Object.fromEntries(Object.entries({ ...saved, ...edits }).filter(([, c]) => typeof c === "string" || c.text !== c.original));

/** The edits sent by the admin page, ready to be saved, if every one is a text for a place that exists. */
export function readChanges(original: Texts, value: unknown): Changes | null {
  if (typeof value !== "object" || value === null) return null;
  const places = new Map(leaves(original).map(([path, text]) => [path.join("."), text]));
  const fits = ([place, text]: [string, unknown]) => places.has(place) && typeof text === "string" && text.trim() !== "" && text.length <= 5000;
  const edits = Object.entries(value);
  return edits.every(fits) ? Object.fromEntries(edits.map(([place, text]) => [place, { original: places.get(place)!, text }])) : null;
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

/** Only what differs, so what someone else saved in the meantime is kept. */
export function changesBetween(original: Texts, edited: Texts): Edits {
  const before = new Map(leaves(original).map(([path, text]) => [path.join("."), text]));
  return Object.fromEntries(
    leaves(edited)
      .map(([path, text]) => [path.join("."), text])
      .filter(([place, text]) => before.get(place) !== text),
  );
}
