/**
 * Plays the opening as the page scrolls, reveals the photographs from their drawings and colours the header.
 * The markup is in src/components/Story.tsx. The same condition switches the styles in src/index.css.
 */
const clamp = (value: number) => Math.min(1, Math.max(0, value));
/** How far `p` has gone between two moments, from 0 to 1. */
const between = (p: number, start: number, end: number) => clamp((p - start) / (end - start));
const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** When each drawn part gives way to the real one. */
const erased: Record<string, [number, number]> = {
  phone: [0.41, 0.44],
  photo: [0.36, 0.42],
  name: [0.52, 0.55],
  title: [0.5, 0.54],
  text: [0.53, 0.56],
  button: [0.55, 0.58],
  foot: [0.57, 0.6],
};
/** When each caption is on screen. The first is the page heading. */
const captionTimes = [
  [-1, 0.045],
  [0.065, 0.44],
  [0.465, 0.665],
  [0.68, 0.795],
  [0.81, 2],
];

export function playStory(story: HTMLElement) {
  const get = <T extends Element = HTMLElement>(selector: string) => story.querySelector<T & HTMLElement>(selector)!;
  const pin = get(".story-pin");
  const stage = get(".story-stage");
  const dark = get(".story-dark");
  const phone = get(".phone");
  const owner = get(".phone-owner");
  const links = get(".story-links");
  const skip = get(".story-skip");
  const hint = get(".phone-hint");
  const touch = get(".phone-touch");
  const notice = get(".notice");
  const note = get(".story-note");
  const [drawing, photo] = story.querySelectorAll<HTMLElement>(".p-photo img");
  const button = get(".p-button");
  const [ask, sent] = button.querySelectorAll<HTMLElement>("span");
  const captions = [get(".story-open"), ...story.querySelectorAll<HTMLElement>(".story-text li")];
  const paths = [...story.querySelectorAll<SVGPathElement>(".phone-drawing path")].map((path) => ({
    path,
    start: Number(path.dataset.start),
    end: Number(path.dataset.end),
    erased: erased[path.dataset.part!],
  }));
  const show = (element: HTMLElement, amount: number) => {
    element.style.opacity = String(amount);
    element.style.visibility = amount ? "visible" : "hidden";
  };
  const real: [HTMLElement, number, number][] = [
    [get(".phone-page"), 0.4, 0.41],
    [get(".phone-body"), 0.405, 0.435],
    [get(".p-name"), 0.52, 0.55],
    [get(".p-menu"), 0.52, 0.55],
    [get(".p-title"), 0.51, 0.55],
    [get(".p-text"), 0.54, 0.57],
    [button, 0.56, 0.59],
    [get(".p-foot"), 0.58, 0.61],
  ];
  const header = document.querySelector<HTMLElement>(".site-header")!;
  const background = (element: Element) => getComputedStyle(element).backgroundColor;
  const colors = { light: background(document.body), dark: background(dark) };
  const themeColor = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  const reveals = [...document.querySelectorAll<HTMLElement>(".reveal")];
  /** Text beside the phone: large screens, and phones held sideways. Same condition as in index.css. */
  const wide = matchMedia("(min-width: 900px), (orientation: landscape) and (max-height: 500px)");
  /** On narrow screens the phone waits below the opening text and moves up when that text has faded. */
  let openTop = 0;
  let top = 0;
  let noticeHeight = 0;
  const measure = () => {
    top = wide.matches ? 88 : 176;
    openTop = wide.matches ? top : Math.max(top, captions[0].offsetTop + captions[0].offsetHeight + 24);
    noticeHeight = notice.offsetHeight;
  };
  /** The first strokes draw themselves, so the opening screen shows what is about to happen. */
  let begun = 0;

  /** Where larger text doesn't fit in the opening, the still version replaces it for good. */
  let still = false;
  function stopIfTooSmall() {
    const [open, ...others] = captions;
    const room = stage.clientHeight - (wide.matches ? 66 : 72);
    const fits =
      open.offsetHeight <= room &&
      captions.every((caption) => caption.scrollWidth <= caption.clientWidth + 1) &&
      others.every((caption) => caption.offsetHeight <= (wide.matches ? room : top - 66));
    if (fits) return;
    still = true;
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (rule instanceof CSSMediaRule && rule.conditionText.includes("scripting: enabled")) rule.media.mediaText = "not all";
      }
    }
    for (const element of story.querySelectorAll("[style]")) element.removeAttribute("style");
    setTone("page");
  }

  function setTone(tone: "paper" | "dark" | "page" | "ink") {
    if (header.dataset.tone === tone) return;
    header.dataset.tone = tone;
    themeColor?.setAttribute("content", tone === "dark" || tone === "ink" ? colors.dark : colors.light);
  }

  function draw() {
    if (still) return;
    const box = story.getBoundingClientRect();
    const height = stage.clientHeight;
    const width = stage.clientWidth;

    if (box.bottom > 0) {
      const p = clamp(-box.top / (box.height - pin.clientHeight));
      const scale = Math.min((height - top - (wide.matches ? 46 : 70)) / 600, 1.15);
      const tilt = (1 - between(p, 0.4, 0.55)) * -1.6;
      phone.style.top = `${openTop + (top - openTop) * ease(between(p, 0.05, 0.13))}px`;
      // The customer's phone steps back and the owner's takes its place.
      const change = ease(between(p, 0.79, 0.88));
      const aside = (wide.matches ? 70 : 20) * scale;
      phone.style.transform = `translateX(calc(-50% - ${change * (wide.matches ? 60 : 130) * scale}px)) scale(${scale * (1 - 0.08 * change)}) rotate(${tilt}deg)`;
      phone.style.opacity = String(1 - 0.7 * change);
      owner.style.top = `${top}px`;
      owner.style.transform = `translateX(calc(-50% + ${aside + (1 - change) * 220}px)) scale(${scale})`;
      show(owner, between(p, 0.79, 0.84));

      const drawn = Math.max(p, begun);
      for (const { path, start, end, erased } of paths) {
        const amount = between(drawn, start, end);
        path.style.strokeDashoffset = String(1 - amount);
        path.style.opacity = String(amount && 1 - between(p, ...erased));
      }
      show(hint, 1 - between(p, 0.02, 0.06));

      // The page turns dark in a circle that grows from the phone.
      const centre = top + 300 * scale;
      const radius = ease(between(p, 0.425, 0.495)) * Math.hypot(width, pin.clientHeight);
      dark.style.clipPath = `circle(${radius}px at ${wide.matches ? 72 : 50}% ${centre}px)`;
      for (const [element, start, end] of real) show(element, between(p, start, end));
      show(drawing, between(p, 0.37, 0.43) * (1 - between(p, 0.56, 0.57)));
      photo.style.clipPath = `inset(0 0 ${100 - between(p, 0.44, 0.55) * 100}% 0)`;

      const pressed = between(p, 0.68, 0.72) * (1 - between(p, 0.75, 0.78));
      show(touch, pressed);
      touch.style.transform = `scale(${1.5 - between(p, 0.68, 0.73) * 0.7})`;
      button.style.transform = `scale(${1 - 0.05 * pressed})`;
      const done = between(p, 0.74, 0.77);
      show(ask, 1 - done);
      show(sent, done);

      captions.forEach((caption, i) => {
        const [start, end] = captionTimes[i];
        // Only the opacity, so a screen reader can always read the whole story.
        caption.style.opacity = String(between(p, start, start + 0.015) * (1 - between(p, end, end + 0.015)));
      });
      // The links of a heading that has faded out can't be reached.
      links.style.visibility = p < 0.06 ? "visible" : "hidden";
      show(skip, p < 0.45 ? between(p, 0.06, 0.075) * (1 - between(p, 0.42, 0.43)) : between(p, 0.48, 0.49) * (1 - between(p, 0.97, 0.99)));
      skip.style.color = p < 0.45 ? "" : "#fff";
      const arrived = between(p, 0.86, 0.92);
      show(notice, arrived);
      // Above the note at the bottom, also on very low screens.
      notice.style.top = `${Math.min(top + (wide.matches ? 300 : 250) * scale, height - noticeHeight - 36)}px`;
      notice.style.transform = `translate(calc(-50% + ${wide.matches ? aside : 0}px), ${(1 - ease(arrived)) * 60}px) scale(${0.9 + 0.1 * arrived})`;
      show(note, between(p, 0.6, 0.64));

      // Solid while the circle crosses the header and while the phone passes under it, so its words stay readable.
      const covered = radius > Math.hypot(width * (wide.matches ? 0.72 : 0.5), centre);
      if (box.bottom < header.offsetHeight) setTone("page");
      else if (p === 1) setTone("ink");
      else setTone(covered ? "dark" : radius ? "page" : "paper");
    } else {
      setTone("page");
    }

    for (const reveal of reveals) {
      const { top, height: size } = reveal.getBoundingClientRect();
      const amount = between(innerHeight * 0.86 - top, size * 0.3, innerHeight * 0.5);
      reveal.style.setProperty("--revealed", `${amount * 100}%`);
    }
  }

  measure();
  // Only with the real fonts: the substitutes are wider and could stop it for nothing.
  document.fonts.ready.then(() => {
    if (still) return;
    measure();
    stopIfTooSmall();
  });
  const started = performance.now() + 300;
  const open = (now: number) => {
    begun = 0.15 * ease(clamp((now - started) / 1700));
    draw();
    if (begun < 0.15) requestAnimationFrame(open);
  };
  open(started);

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      draw();
    });
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", () => {
    if (still) return;
    measure();
    stopIfTooSmall();
    queue();
  });
}
