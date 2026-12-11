import type { Metadata } from "next";
import Img from "@/components/Img";
import Kinetic from "@/components/Kinetic";
import PosterLang from "@/components/PosterLang";
import { Aloe, Arrow, Flower, Hands, WhatsApp } from "@/components/Icons";
import { WA_AIRPORT, WA_HARBOR, wa } from "@/lib/site";

export const metadata: Metadata = {
  title: "Massage Treatments",
  description: "Flores Signature, Therapeutic Focus and After-Sun Recovery massages at Cocomama in Labuan Bajo. Prices include tax and service.",
};

const TREATMENTS = [
  {
    icon: <Flower />,
    name: "Flores Signature Massage",
    tag: "Our most loved treatment.",
    text: "Full-body massage with therapeutic pressure and aromatherapy oils to restore balance and ease tension.",
    prices: [
      ["90 min", "Rp300.000", "Full body and face"],
      ["60 min", "Rp220.000", "Full body"],
      ["30 min", "Rp125.000", "Back, head & face, or feet"],
    ],
  },
  {
    icon: <Hands />,
    name: "Therapeutic Focus Massage",
    tag: "Targeted. Effective. Restorative.",
    text: "Your therapist focuses on areas of tension to relieve pain and improve mobility.",
    chips: ["Back pain", "Injury", "Post-activity", "Prenatal"],
    prices: [
      ["90 min", "Rp360.000"],
      ["60 min", "Rp275.000"],
      ["30 min", "Rp165.000"],
    ],
  },
  {
    icon: <Aloe />,
    name: "After-Sun Recovery Ritual",
    tag: "Soothe. Cool & rehydrate.",
    text: "A calming massage with pure aloe vera gel to soothe sun-exposed skin, reduce redness and hydrate.",
    prices: [
      ["90 min", "Rp395.000"],
      ["60 min", "Rp300.000"],
      ["30 min", "Rp180.000"],
    ],
  },
];

export default function Massage() {
  return (
    <>
      <section className="frame frame--first frame--hero split paper" aria-label="Spa treatments">
        <div className="split__text">
          <Kinetic as="h1" text="Spa treatments" />
          <p className="lede" data-reveal>
            After a day in Komodo National Park, unwind with a massage made with our own natural products. A quick refresh before your flight, or a longer half-day escape.
          </p>
          <ul className="facts" data-stagger>
            <li><span className="coconut" aria-hidden /> From Rp125.000</li>
            <li><span className="coconut" aria-hidden /> Two spas in Labuan Bajo</li>
            <li><span className="coconut" aria-hidden /> Free hotel transfer</li>
            <li><span className="coconut" aria-hidden /> Only our own natural products</li>
          </ul>
          <div className="btns" data-reveal>
            <a className="btn" href={wa(WA_AIRPORT, "Hi Cocomama, I’d like to book a massage.")} target="_blank" rel="noopener noreferrer"><WhatsApp /> Book now</a>
            <a className="btn btn--ghost" href="#menu">See prices <Arrow /></a>
          </div>
        </div>
        <div className="split__media" data-reveal="img" data-tilt>
          <Img name="spa-team" alt="Five Cocomama therapists smiling in the spa" priority sizes="(min-width: 1024px) 100vw, 140vw" position="50% 40%" />
        </div>
      </section>

      <section id="menu" className="frame menu2 paper-2" aria-label="Massage menu">
        <div className="menu">
          <div className="menu__head">
            <div>
              <Kinetic text="Massage menu" />
              <p className="note" data-reveal>Prices include tax and service charge.</p>
            </div>
            <div className="btns" data-reveal>
              <a className="btn" href={wa(WA_AIRPORT, "Hi Cocomama Airport Spa, I’d like to book a massage.")} target="_blank" rel="noopener noreferrer"><WhatsApp /> Book at Airport Spa</a>
              <a className="btn btn--ghost" href={wa(WA_HARBOR, "Hi Cocomama Harbor Spa, I’d like to book a massage.")} target="_blank" rel="noopener noreferrer"><WhatsApp /> Book at Harbor Spa</a>
            </div>
          </div>
          <div className="trows" data-stagger>
            {TREATMENTS.map((t) => (
              <article className="trow" key={t.name}>
                <span className="ticket__icon">{t.icon}</span>
                <div className="trow__info">
                  <h3>{t.name}</h3>
                  <p className="ticket__tag">{t.tag}</p>
                  <p>{t.text}</p>
                  {t.chips && <ul className="chips">{t.chips.map((c) => <li key={c}>{c}</li>)}</ul>}
                </div>
                <div className="prices">
                  {t.prices.map(([d, p, n]) => (
                    <div className="price" key={d}>
                      <span>{d}</span><i /><b>{p}</b>
                      {n && <small>{n}</small>}
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </div>
        <div className="stack2">
          <div className="tile" data-tilt data-reveal="img"><Img name="massage-legs" alt="Therapist massaging a guest's lower legs" sizes="(min-width: 1024px) 30vw, 50vw" /></div>
          <div className="tile" data-tilt data-reveal="img"><Img name="massage-feet" alt="Therapist giving a foot massage" sizes="(min-width: 1024px) 30vw, 50vw" /></div>
        </div>
      </section>

      <section className="frame frame--last posterrow paper" aria-label="Printed menu">
        <div className="posterrow__text">
          <Kinetic text="Nourishing creams, natural ingredients" />
          <p className="lede" data-reveal>Our massage creams are blended to hydrate, relax and restore. Switch the menu to 中文 for our Chinese guests.</p>
          <div className="btns" data-reveal>
            <a className="btn" href={wa(WA_AIRPORT, "Hi Cocomama, I’d like to book a massage.")} target="_blank" rel="noopener noreferrer"><WhatsApp /> Book now</a>
          </div>
        </div>
        <PosterLang />
        <div className="tile" data-tilt data-reveal="img"><Img name="moisturizer" alt="Cocomama coconut moisturiser used in our massages" sizes="(min-width: 1024px) 65vw, 100vw" /></div>
      </section>
    </>
  );
}
