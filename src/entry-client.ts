import "./index.css";
import { startForm } from "./contact";
import { playStory } from "./story";

const story = document.querySelector<HTMLElement>(".story");
// Same condition as in index.css. Without it the opening stays a plain section.
if (story && matchMedia("(scripting: enabled) and (prefers-reduced-motion: no-preference)").matches) playStory(story);

const menu = document.querySelector<HTMLDetailsElement>(".menu");
if (menu) {
  addEventListener("click", ({ target }) => {
    if (!menu.contains(target as Node) || (target as Element).closest("a")) menu.open = false;
  });
  addEventListener("keydown", ({ key }) => {
    if (key !== "Escape" || !menu.open) return;
    menu.open = false;
    menu.querySelector("summary")!.focus();
  });
}

const form = document.querySelector<HTMLFormElement>(".contact-form form");
if (form) startForm(form);
