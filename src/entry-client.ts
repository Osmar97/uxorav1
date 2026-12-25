import "./index.css";
import { playStory } from "./story";

const story = document.querySelector<HTMLElement>(".story");
// Same condition as in index.css. Without it the opening stays a plain section.
if (story && matchMedia("(scripting: enabled) and (prefers-reduced-motion: no-preference)").matches) playStory(story);
