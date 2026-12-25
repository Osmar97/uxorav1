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

/** Only what differs from the original, so later corrections in the code still reach the other texts. */
export function changesBetween(original: Texts, edited: Texts): Changes {
  const before = new Map(leaves(original).map(([path, text]) => [path.join("."), text]));
  return Object.fromEntries(
    leaves(edited)
      .map(([path, text]) => [path.join("."), text])
      .filter(([place, text]) => before.get(place) !== text),
  );
}
