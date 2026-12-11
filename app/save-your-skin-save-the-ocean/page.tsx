import type { Metadata } from "next";
import Img from "@/components/Img";
import Kinetic from "@/components/Kinetic";
import { WhatsApp } from "@/components/Icons";
import { WA_AIRPORT, wa } from "@/lib/site";

export const metadata: Metadata = {
  title: "Save your Skin, Save the Ocean",
  description: "Cocomama reef-safe SPF 30+ sunscreen: approved by Indonesia's FDA, kind to every skin and to the coral reefs of Komodo.",
};

const buy = wa(WA_AIRPORT, "Hi Cocomama, I’d like to get the reef-safe sunscreen.");

export default function Ocean() {
  return (
    <>
      <section className="frame frame--first frame--hero tri" aria-label="Reef-safe sunscreen">
        <div className="tile" data-tilt data-reveal="img">
          <Img name="sunscreen-hands" alt="Hands holding an open tin of Cocomama natural sunscreen" priority sizes="(min-width: 1024px) 40vw, 50vw" position="50% 45%" />
        </div>
        <div className="tri__text paper">
          <Kinetic as="h1" text="Reef-safe sunscreen, for all" />
          <p className="lede" data-reveal>
            Approved by Indonesia’s FDA and gentle on every skin, from babies to divers. Your skin stays protected and the coral stays alive.
          </p>
          <ul className="chips chips--lg" data-stagger>
            <li>SPF 30+</li>
            <li>FDA approved</li>
            <li>Reef-safe</li>
            <li>All ages</li>
          </ul>
          <div className="btns" data-reveal>
            <a className="btn" href={buy} target="_blank" rel="noopener noreferrer"><WhatsApp /> Get yours now</a>
          </div>
        </div>
        <div className="tile" data-tilt data-reveal="img">
          <Img name="sunscreen-smile" alt="Smiling woman applying Cocomama sunscreen" priority sizes="(min-width: 1024px) 60vw, 50vw" position="45% 50%" />
        </div>
      </section>

      <section className="frame frame--auto storygrid dark" aria-label="Our story">
        <div className="split__media" data-parallax>
          <div className="media"><Img name="diver" alt="Smiling diver in the sea of Komodo National Park" sizes="(min-width: 1024px) 50vw, 100vw" position="50% 40%" /></div>
        </div>
        <div className="storygrid__text">
          <Kinetic text="A story of love, passion and sustainability" />
          <ul className="beats" data-stagger>
            <li>
              <span className="coconut" aria-hidden />
              <h3>Living by the reef</h3>
              <p>Michelle Gina and Stefanus Lega live in a coastal town inside Komodo National Park.</p>
            </li>
            <li>
              <span className="coconut" aria-hidden />
              <h3>A labour of love</h3>
              <p>Pregnant in the tropics, Michelle’s skin turned sensitive, so she made her own formulas with cold-pressed coconut oil.</p>
            </li>
            <li>
              <span className="coconut" aria-hidden />
              <h3>Kind to the ocean</h3>
              <p>Stefanus, a scuba diver, helped develop reef-safe sunscreen and soap bars, gentle on skin and sea.</p>
            </li>
          </ul>
        </div>
      </section>

      <section className="frame frame--last band paper" aria-label="Get your sunscreen">
        <div className="band__text">
          <Kinetic text="Save your skin, save the ocean" />
          <p className="lede" data-reveal>Everyone has a role in protecting the reef. Start with what you put on your skin.</p>
          <div className="circles" data-stagger aria-hidden>
            <div className="tile"><Img name="sunscreen-beach" alt="" sizes="140px" position="55% 40%" /></div>
            <div className="tile"><Img name="sunscreen-hands" alt="" sizes="140px" position="50% 45%" /></div>
          </div>
          <div className="btns" data-reveal>
            <a className="btn" href={buy} target="_blank" rel="noopener noreferrer"><WhatsApp /> Get yours now</a>
          </div>
        </div>
        <div className="split__media" data-reveal="img">
          <Img name="sunscreen-face" alt="Woman holding Cocomama natural sunblock beside her face" sizes="(min-width: 1024px) 50vw, 100vw" position="50% 42%" />
        </div>
      </section>
    </>
  );
}
