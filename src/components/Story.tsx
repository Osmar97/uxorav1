import { photos } from "@/content/site";
import type { Texts } from "@/content/texts";

/** Small, repeatable irregularities, so the drawing looks the same in every build. */
function hand(seed: number) {
  const shake = (amount: number) => {
    seed = (seed * 16807) % 2147483647;
    return (seed / 2147483647 - 0.5) * amount;
  };
  const n = (value: number) => value.toFixed(1);
  const line = (x1: number, y1: number, x2: number, y2: number) =>
    `M${n(x1 + shake(3))} ${n(y1 + shake(3))}` +
    `Q${n((x1 + x2) / 2 + shake(6))} ${n((y1 + y2) / 2 + shake(6))} ${n(x2 + shake(3))} ${n(y2 + shake(3))}`;
  const box = (x: number, y: number, w: number, h: number) =>
    line(x - 3, y, x + w + 3, y) +
    line(x + w, y - 3, x + w, y + h + 3) +
    line(x + w + 3, y + h, x - 3, y + h) +
    line(x, y + h + 3, x, y - 3);
  return { line, box };
}

const { line, box } = hand(5);

/** Strokes in the phone's 300 by 600 space: which part they draw, and when they start and end (0 to 1 of the scroll). */
const strokes: [part: string, start: number, end: number, path: string][] = [
  [
    "phone",
    0.01,
    0.15,
    "M46 2C120 -1 200 4 254 1Q299 2 299 46C302 200 297 400 299 554Q299 599 254 599C200 602 110 597 46 599Q1 599 1 554C-2 400 3 200 1 46Q1 2 54 1",
  ],
  ["name", 0.15, 0.18, box(28, 30, 74, 24)],
  ["name", 0.18, 0.195, line(250, 36, 274, 36) + line(250, 47, 274, 47)],
  ["photo", 0.19, 0.235, box(12, 74, 276, 208)],
  ["photo", 0.23, 0.25, line(12, 74, 288, 282)],
  ["photo", 0.245, 0.265, line(288, 74, 12, 282)],
  ["title", 0.265, 0.29, `M30 316q12 -14 22 0${"t22 0".repeat(8)}`],
  ["title", 0.285, 0.305, `M30 350q12 -14 22 0${"t22 0".repeat(4)}`],
  ["text", 0.3, 0.312, line(30, 396, 262, 396)],
  ["text", 0.31, 0.32, line(30, 418, 214, 418)],
  ["button", 0.315, 0.35, box(28, 446, 244, 54)],
  ["button", 0.345, 0.355, line(96, 473, 204, 473)],
  ["foot", 0.35, 0.36, line(30, 532, 128, 532)],
];

/**
 * The opening. Without a script, or when the visitor prefers less motion, it is a plain section with the finished
 * phone. Otherwise src/story.ts plays it as the page scrolls.
 */
export function Story({ opening, example }: Pick<Texts, "opening" | "example">) {
  return (
    <section className="story">
      <div className="story-pin">
        <div className="story-dark" />
        <div className="story-stage">
          <div className="story-text">
            <div className="story-open">
              <h1>{opening.title}</h1>
              <p>{opening.text}</p>
              <div className="story-links">
                <a href="#contacto">{opening.button}</a>
                <a href="#servicos">{opening.link}</a>
              </div>
              <p className="story-small">{opening.note}</p>
            </div>
            <ol>
              {example.steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
          <div className="phone" role="img" aria-label={`${example.note}: ${example.title}`}>
            <div className="phone-body" />
            <div className="phone-screen">
              <div className="phone-page" />
              <p className="p-name">{example.shop}</p>
              <div className="p-menu" />
              <div className="p-photo">
                <img src={photos.aparelhos.drawing} srcSet="/fotos/aparelhos-lapis-600.webp 600w, /fotos/aparelhos-lapis.webp 760w" sizes="280px" alt="" width={760} height={507} />
                <img src={photos.aparelhos.src} srcSet="/fotos/aparelhos-600.webp 600w, /fotos/aparelhos.webp 1024w" sizes="280px" alt="" width={1024} height={683} />
              </div>
              <p className="p-title">{example.title}</p>
              <p className="p-text">{example.text}</p>
              <div className="p-button">
                <span>{example.button}</span>
                <span>{example.sent}</span>
              </div>
              <p className="p-foot">{example.foot}</p>
            </div>
            <svg className="phone-drawing" viewBox="0 0 300 600" aria-hidden="true">
              {strokes.map(([part, start, end, path]) => (
                <path key={path} d={path} pathLength={1} data-part={part} data-start={start} data-end={end} />
              ))}
            </svg>
            <div className="phone-hint">
              <svg viewBox="0 0 34 64" aria-hidden="true">
                <path d="M17 3C12 20 22 34 17 60M5 47l12 14 11-15" />
              </svg>
            </div>
            <div className="phone-touch" />
          </div>
          {/* The owner's phone, so the notice isn't taken for one on the customer's. */}
          <div className="phone-owner" aria-hidden="true">
            <div className="phone-body" />
            <p>10:24</p>
          </div>
          <div className="notice">
            <p className="text-small">{example.noticeWhere}</p>
            <p className="text-[19px] font-bold">{example.noticeTitle}</p>
            <p className="text-base">{example.noticeText}</p>
          </div>
          <p className="story-note">{example.note}</p>
          <a href="#projetos" className="story-skip">
            {opening.skip}
          </a>
        </div>
      </div>
    </section>
  );
}
