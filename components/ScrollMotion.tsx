"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-triggered motion for the whole site. Everything plays once, uses only
 * transform/opacity, and stays inside its own (overflow-clipped) section:
 *   data-reveal         → rise + fade
 *   data-reveal="img"   → image settles from a slight zoom inside its tile
 *   data-stagger        → children rise one after another
 *   data-parallax       → image drifts a few percent inside its tile while scrolling
 *   data-kinetic        → heading words rise out of their line masks
 *   data-tilt           → on a mouse or trackpad, the image leans toward the pointer
 *                         inside its own clipped tile (never past the tile edge)
 */
export default function ScrollMotion() {
  const path = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        const img = el.dataset.reveal === "img" ? el.querySelector("img") : null;
        const st = { trigger: el, start: "top bottom-=8", once: true };
        if (img) {
          gsap.fromTo(img, { scale: 1.16, opacity: 0 }, { scale: 1, opacity: 1, duration: 1.2, ease: "power3.out", scrollTrigger: st, clearProps: "transform" });
        } else {
          gsap.fromTo(el, { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: "power3.out", scrollTrigger: st, clearProps: "transform" });
        }
      });

      gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
        gsap.fromTo(
          el.children,
          { y: 22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", stagger: 0.08, scrollTrigger: { trigger: el, start: "top bottom-=8", once: true }, clearProps: "transform" },
        );
      });

      gsap.utils.toArray<HTMLElement>("[data-kinetic]").forEach((el) => {
        gsap.to(el.querySelectorAll(".w > span"), {
          y: 0, duration: 0.8, ease: "power3.out", stagger: 0.06,
          scrollTrigger: { trigger: el, start: "top bottom-=8", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        // Move the image inside its own clipped .media layer, never the layer itself.
        const media = (el.querySelector<HTMLElement>(".media") ?? el).querySelector("img");
        if (!media) return;
        gsap.fromTo(
          media,
          { yPercent: -4, scale: 1.1 },
          { yPercent: 4, scale: 1.1, ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: 0.6 } },
        );
      });
    });

    // Pointer-follow images: only for real hover pointers, only inside the tile.
    const cleanups: (() => void)[] = [];
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      gsap.utils.toArray<HTMLElement>("[data-tilt]").forEach((el) => {
        const img = el.querySelector("img");
        if (!img) return;
        const xTo = gsap.quickTo(img, "xPercent", { duration: 0.7, ease: "power3.out" });
        const yTo = gsap.quickTo(img, "yPercent", { duration: 0.7, ease: "power3.out" });
        const enter = () => gsap.to(img, { scale: 1.07, duration: 0.7, ease: "power3.out", overwrite: "auto" });
        const move = (e: PointerEvent) => {
          const r = el.getBoundingClientRect();
          xTo(-((e.clientX - r.left) / r.width - 0.5) * 5);
          yTo(-((e.clientY - r.top) / r.height - 0.5) * 5);
        };
        const leave = () => {
          xTo(0);
          yTo(0);
          gsap.to(img, { scale: 1, duration: 0.9, ease: "power3.out", overwrite: "auto" });
        };
        el.addEventListener("pointerenter", enter);
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        cleanups.push(() => {
          el.removeEventListener("pointerenter", enter);
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
          gsap.set(img, { clearProps: "transform" });
        });
      });
    }

    const refresh = () => ScrollTrigger.refresh();
    const t = window.setTimeout(refresh, 300);
    window.addEventListener("load", refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("load", refresh);
      cleanups.forEach((f) => f());
      ctx.revert();
    };
  }, [path]);

  return null;
}
