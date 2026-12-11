import type { Metadata } from "next";
import Img from "@/components/Img";
import Kinetic from "@/components/Kinetic";
import { WhatsApp } from "@/components/Icons";
import { WA_HARBOR, wa } from "@/lib/site";

export const metadata: Metadata = {
  title: "Yoga Class",
  description: "Daily morning yin yoga at Cocomama Harbor Spa, Labuan Bajo. Monday to Saturday, 8.30–9.30 AM, max 6 students, Rp150.000.",
};

const register = wa(WA_HARBOR, "Hi Cocomama, I’d like to register for yoga class.");

export default function Yoga() {
  return (
    <>
      <section className="frame frame--first frame--hero yoga-hero paper" aria-label="Yin yoga">
        <div className="split__media" data-reveal="img">
          <Img name="yoga-beach" alt="Woman in a seated meditation on a yoga mat by the sea" priority sizes="(min-width: 1024px) 45vw, 100vw" position="50% 55%" />
        </div>
        <div className="yoga-hero__text">
          <Kinetic as="h1" text="Yin yoga every morning" />
          <p className="lede" data-reveal>
            Daily group sessions at Cocomama, Monday to Saturday. Prefer another time of day? Ask us for a private class.
          </p>
          <ul className="info" data-stagger>
            <li><b>8.30 – 9.30 AM</b><span>60 minutes, Monday to Saturday</span></li>
            <li><b>Rp150.000</b><span>per person</span></li>
            <li><b>Max 6 students</b><span>beginners and intermediate</span></li>
            <li><b>Harbor Spa</b><span>inside Hotel Eco Tree</span></li>
          </ul>
          <div className="btns" data-reveal>
            <a className="btn" href={register} target="_blank" rel="noopener noreferrer"><WhatsApp /> Register now</a>
            <a className="btn btn--ghost" href={wa(WA_HARBOR, "Hi Cocomama, I’d like to book a private yoga class.")} target="_blank" rel="noopener noreferrer">Private class</a>
          </div>
        </div>
      </section>

      <section className="frame frame--last posters2 dark" aria-label="About yin yoga">
        <div className="posterrow__text">
          <Kinetic text="Slow down, soften and reconnect" />
          <p className="lede" data-reveal>
            Each posture is held for 3 to 5 minutes to work through the meridians, mostly seated, with deep tissue stretching. When you welcome touch, our certified massage therapist adds gentle hands-on help.
          </p>
          <p className="lede" data-reveal>Bajo Yoga moved from Wae Cicu to Cocomama in 2025.</p>
          <div className="btns" data-reveal>
            <a className="btn btn--light" href={register} target="_blank" rel="noopener noreferrer"><WhatsApp /> Register now</a>
          </div>
        </div>
        <div className="poster poster--yoga" data-reveal="img">
          <Img name="yin-yoga" alt="Yin yoga massage poster: daily 8.30–9.30 AM at Cocomama Harbor Spa, Rp150.000" sizes="(min-width: 1024px) 50vh, 50vw" />
        </div>
        <div className="poster poster--yoga" data-reveal="img">
          <Img name="yoga-morning" alt="Yoga morning poster: 60 minutes, Rp150k, max 6 people, reservations at Harbor Spa" sizes="(min-width: 1024px) 50vh, 50vw" />
        </div>
      </section>
    </>
  );
}
