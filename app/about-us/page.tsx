import type { Metadata } from "next";
import Img from "@/components/Img";
import Kinetic from "@/components/Kinetic";
import { Arrow, Mail, Pin } from "@/components/Icons";
import { CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "About us",
  description: "Cocomama was founded by Michelle Gina and Stefanus Lega in Labuan Bajo to make safe, natural and sustainable skincare.",
};

export default function About() {
  return (
    <>
      <section className="frame frame--first frame--hero about-hero paper" aria-label="About Cocomama">
        <div className="split__text">
          <Kinetic as="h1" text="Born from a love of the ocean" />
          <p className="lede" data-reveal>
            Michelle Gina and Stefanus Lega founded Cocomama to make safe, effective and sustainable skincare: natural, locally sourced ingredients in reusable packaging.
          </p>
          <ul className="facts" data-stagger>
            <li><span className="coconut" aria-hidden /> Natural ingredients</li>
            <li><span className="coconut" aria-hidden /> Locally sourced</li>
            <li><span className="coconut" aria-hidden /> Reusable packaging</li>
            <li><span className="coconut" aria-hidden /> Reef-safe</li>
          </ul>
        </div>
        <div className="tile" data-tilt data-reveal="img">
          <Img name="team-palms" alt="The Cocomama team standing together under palm trees" priority sizes="(min-width: 1024px) 50vw, 50vw" position="50% 40%" />
        </div>
        <div className="tile" data-tilt data-reveal="img">
          <Img name="team-office" alt="The Cocomama shop team at the wellness centre" priority sizes="(min-width: 1024px) 50vw, 50vw" position="50% 70%" />
        </div>
      </section>

      <section className="frame founders" aria-label="Our founders">
        <article className="founder">
          <div className="tile" data-parallax>
            <div className="media"><Img name="moisturizer" alt="Cocomama coconut moisturiser, made from Michelle's first coconut-oil formulas" sizes="(min-width: 1024px) 80vw, 100vw" /></div>
          </div>
          <div className="founder__text" data-reveal>
            <h2>Michelle Gina</h2>
            <p>A trained yoga instructor who sees skincare as part of wellness. Her first coconut-oil formulas became a hit with her yoga students.</p>
          </div>
        </article>
        <article className="founder">
          <div className="tile" data-parallax>
            <div className="media"><Img name="sunscreen-hands" alt="Cocomama reef-safe sunscreen" sizes="(min-width: 1024px) 50vw, 100vw" position="50% 42%" /></div>
          </div>
          <div className="founder__text" data-reveal>
            <h2>Stefanus Lega</h2>
            <p>A passionate scuba diver committed to protecting the ocean, who helped create our reef-safe sunscreen and soap bars.</p>
          </div>
        </article>
      </section>

      <section className="frame frame--last band band--rev paper" aria-label="Giving back">
        <div className="split__media" data-reveal="img">
          <Img name="therapist" alt="Smiling Cocomama staff member in a brown apron" sizes="(min-width: 1024px) 50vw, 100vw" position="50% 28%" />
        </div>
        <div className="band__text">
          <Kinetic text="A small business, making a big difference" />
          <p className="lede" data-reveal>We give back to our community and support businesses working to protect the environment of Indonesia.</p>
          <div className="spa__meta" data-reveal>
            <div><Pin /> {CONTACT.address}</div>
            <div><Mail /> {CONTACT.email}</div>
          </div>
          <div className="btns" data-reveal>
            <a className="btn" href={CONTACT.maps} target="_blank" rel="noopener noreferrer">Visit us <Arrow /></a>
          </div>
        </div>
      </section>
    </>
  );
}
