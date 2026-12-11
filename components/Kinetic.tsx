import { Fragment, type CSSProperties, type ElementType } from "react";

/**
 * Heading whose words rise into place inside their own line box (never outside it).
 * Server-rendered with each word lowered into its mask. Page titles (h1, always in
 * the first screen) rise with a CSS animation so they never wait for JavaScript;
 * other headings are lifted by ScrollMotion (GSAP) when they enter the screen.
 * `manual` headings are animated by their own component (the home coconut story).
 * Reduced-motion and no-JS visitors get the words in place through CSS.
 */
export default function Kinetic({ text, as = "h2", className, manual = false }: { text: string; as?: ElementType; className?: string; manual?: boolean }) {
  const Tag = as;
  const now = as === "h1";
  const words = text.split(" ");
  return (
    <Tag className={`kh${now ? " kh--now" : ""} ${className ?? ""}`} aria-label={text} data-kinetic={now || manual ? undefined : ""}>
      {words.map((w, i) => (
        <Fragment key={i}>
          <span className="w" aria-hidden style={{ "--i": i } as CSSProperties}>
            <span>{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
