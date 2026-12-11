"use client";
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { CoconutScene } from "./coconut/scene";

gsap.registerPlugin(ScrollTrigger);

/**
 * True when WebGL runs on a real GPU. Software renderers (SwiftShader, llvmpipe) draw
 * every pixel on the CPU and would make the page stutter, so those visitors keep the
 * still image of the coconut instead.
 */
function hasFastWebGL() {
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") ?? c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : "";
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

/** Scroll position (0–1) at which each text layer is fully in view; used when a keyboard user tabs into one. */
const LAYER_AT = [0, 0.5, 0.95];
const BADGE_TILT = [-8, 7, -5, 9];

/**
 * The home page story: one tall section with a sticky stage. The 3D coconut and three
 * text layers live inside the stage, so nothing ever covers the sections around it.
 * Scrolling turns the coconut, cracks it open and parts the halves while the text
 * layers hand over. No JavaScript or reduced motion: CSS lays the layers out in order.
 */
export default function CoconutStory({ label, poster, children }: { label: string; poster: ReactNode; children: ReactNode }) {
  const sec = useRef<HTMLElement>(null);
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sec.current;
    const hostEl = host.current;
    if (!el || !hostEl) return;
    if (!document.documentElement.classList.contains("js")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const stage = el.querySelector<HTMLElement>(".cstory__stage")!;
    const layers = gsap.utils.toArray<HTMLElement>(".cstory__layer", el);
    const badges = gsap.utils.toArray<HTMLElement>(".cbadge", el);
    let scene: CoconutScene | null = null;
    let disposed = false;
    let progress = 0;
    let headerH = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0;
    const onResize = () => { headerH = document.querySelector<HTMLElement>(".header")?.offsetHeight ?? 0; };
    window.addEventListener("resize", onResize);

    const setStep = (p: number) => {
      const step = p < 0.14 ? "1" : p < 0.71 ? "2" : "3";
      if (stage.dataset.step !== step) stage.dataset.step = step;
    };

    let st: ScrollTrigger | undefined;
    const ctx = gsap.context(() => {
      const [l1, l2, l3] = layers;
      const words = (l: HTMLElement) => l.querySelectorAll(".kh .w > span");
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
          onUpdate: (self) => {
            progress = self.progress;
            scene?.setProgress(progress);
            setStep(progress);
          },
        },
      });
      st = tl.scrollTrigger;
      tl.to(l1, { opacity: 0, y: -60, duration: 0.08, ease: "power1.in" }, 0.06)
        .set(l2, { opacity: 1 }, 0.16)
        .fromTo(words(l2), { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, stagger: 0.012, duration: 0.08, ease: "power2.out" }, 0.16)
        .fromTo(l2.querySelector(".lede"), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.06 }, 0.22)
        .fromTo(
          badges,
          { scale: 0.2, opacity: 0, rotate: -40 },
          { scale: 1, opacity: 1, rotate: (i: number) => BADGE_TILT[i % BADGE_TILT.length], stagger: 0.02, duration: 0.06, ease: "back.out(1.6)" },
          0.3,
        )
        .to(l2.querySelectorAll(".cstory__copy"), { opacity: 0, y: -50, duration: 0.06 }, 0.66)
        .to(badges, { scale: 0.6, opacity: 0, duration: 0.05, stagger: 0.01 }, 0.66)
        .set(l3, { opacity: 1 }, 0.73)
        .fromTo(words(l3), { y: 0, yPercent: 105 }, { y: 0, yPercent: 0, stagger: 0.01, duration: 0.08, ease: "power2.out" }, 0.73)
        .fromTo(l3.querySelectorAll(".lede, .btns"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.03, duration: 0.08 }, 0.78)
        .to({}, { duration: 0.01 }, 0.99);
    }, el);

    // A keyboard user tabbing into a layer that is not on screen is scrolled to it.
    const onFocus = (e: FocusEvent) => {
      const i = layers.findIndex((l) => l.contains(e.target as Node));
      if (i < 0 || !st || stage.dataset.step === String(i + 1)) return;
      window.scrollTo({ top: st.start + LAYER_AT[i] * (st.end - st.start), behavior: "instant" as ScrollBehavior });
    };
    el.addEventListener("focusin", onFocus);

    // The 3D scene loads after the first paint; the poster image shows until then.
    const start = () => {
      if (!hasFastWebGL()) return;
      import("./coconut/scene")
        .then(async ({ createCoconutScene }) => {
          if (disposed) return;
          try {
            const made = await createCoconutScene(hostEl, {
              still: new URLSearchParams(location.search).has("still"),
              headerPx: () => headerH,
              onReady: () => el.classList.add("is-3d"),
              cancelled: () => disposed,
            });
            if (!made) return;
            if (disposed) {
              made.dispose();
              return;
            }
            scene = made;
            scene.setProgress(progress);
          } catch {
            /* WebGL failed: the poster image stays */
          }
        })
        .catch(() => {});
    };
    // Start the 3D on the visitor's first interaction (mouse, touch, scroll or key), like a
    // video facade: the opening seconds stay free for the page itself, and until then the
    // still image (a render of the same coconut) is shown.
    let started = false;
    const kick = () => {
      if (started) return;
      started = true;
      cancelWake();
      start();
    };
    const wakeEvents = ["pointermove", "pointerdown", "wheel", "touchstart", "keydown", "scroll"] as const;
    wakeEvents.forEach((ev) => window.addEventListener(ev, kick, { passive: true, once: true }));
    function cancelWake() {
      wakeEvents.forEach((ev) => window.removeEventListener(ev, kick));
    }

    return () => {
      disposed = true;
      cancelWake();
      window.removeEventListener("resize", onResize);
      el.removeEventListener("focusin", onFocus);
      ctx.revert();
      scene?.dispose();
      el.classList.remove("is-3d");
    };
  }, []);

  return (
    <section ref={sec} className="cstory paper" aria-label={label}>
      <div className="cstory__stage" data-step="1">
        <div ref={host} className="cstory__scene" aria-hidden>
          {poster}
        </div>
        {children}
      </div>
    </section>
  );
}
