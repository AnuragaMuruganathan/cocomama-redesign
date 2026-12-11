import Link from "next/link";
import Img from "@/components/Img";
import Kinetic from "@/components/Kinetic";
import SpaSwitcher from "@/components/SpaSwitcher";
import CoconutStory from "@/components/CoconutStory";
import MapPins from "@/components/MapPins";
import { Arrow, Check, Rotate, WhatsApp } from "@/components/Icons";
import { WA_AIRPORT, WA_HARBOR, wa } from "@/lib/site";

const SERVICES = [
  { href: "/massage-treatments", title: "Massage", text: "Signature treatments made only with our own natural products.", img: "spa-team", pos: "50% 40%", alt: "The Cocomama therapists in their red uniforms" },
  { href: "/yoga-class", title: "Yoga class", text: "Daily morning yin yoga, or a private class at your time.", img: "yoga-beach", pos: "50% 60%", alt: "Woman meditating on a yoga mat on the beach" },
  { href: "/our-products", title: "Our products", text: "Coconut oil, balms, parfum and moisturiser from Flores.", img: "parfum-balm", pos: "50% 45%", alt: "Hand holding a Cocomama parfum balm tin" },
  { href: "/save-your-skin-save-the-ocean", title: "Save the ocean", text: "Reef-safe SPF 30+ sunscreen, kind to skin and coral.", img: "sunscreen-beach", pos: "50% 45%", alt: "Woman holding Cocomama reef-safe sunscreen on the beach" },
] as const;

export default function Home() {
  return (
    <>
      {/* Coconut story: hero, cracked coconut, brand story (one sticky stage) */}
      <CoconutStory
        label="Welcome to Cocomama"
        poster={<img className="cstory__poster" src="/img/coconut-poster.webp" alt="" width={480} height={494} decoding="async" />}
      >
        <div className="cstory__layer cstory__l1">
          <div className="cstory__copy">
            <Kinetic as="h1" text="Holiday in body, mind & skin" />
            <p className="lede">Natural skincare, massage and yin yoga in Labuan Bajo, Flores.</p>
            <div className="btns">
              <a className="btn" href={wa(WA_AIRPORT, "Hi Cocomama, I’d like to book a treatment.")} target="_blank" rel="noopener noreferrer">
                <WhatsApp /> Book a treatment
              </a>
              <Link prefetch={false} className="btn btn--ghost" href="/massage-treatments">
                Spa menu <Arrow />
              </Link>
            </div>
          </div>
          <p className="cstory__hint" aria-hidden>
            <Rotate /> <span className="fine">Drag to turn the coconut</span><span className="coarse">Swipe to turn the coconut</span>
          </p>
        </div>
        <div className="cstory__layer cstory__l2">
          <div className="cstory__copy">
            <Kinetic text="Cold-pressed from Flores coconuts" manual />
            <p className="lede">Pure virgin coconut oil, straight from nature to your skin.</p>
          </div>
          <ul className="cbadges">
            <li className="cbadge">Cold-pressed</li>
            <li className="cbadge">Reef-safe</li>
            <li className="cbadge">Locally sourced</li>
            <li className="cbadge">Reusable packaging</li>
          </ul>
        </div>
        <div className="cstory__layer cstory__l3">
          <div className="cstory__copy">
            <Kinetic text="From sustainable skincare to signature spa wellness" manual />
            <p className="lede">
              Gina and Stefan began with safe, natural skincare rooted in Flores Island. Today every Cocomama treatment uses only those products.
            </p>
            <div className="btns">
              <Link prefetch={false} className="btn" href="/our-products">Our products <Arrow /></Link>
              <Link prefetch={false} className="btn btn--ghost" href="/about-us">Our story</Link>
            </div>
          </div>
        </div>
      </CoconutStory>

      {/* Services */}
      <section className="frame strip" aria-label="What we offer">
        {SERVICES.map((s) => (
          <Link prefetch={false} key={s.href} href={s.href} className="card-tile zoom" data-parallax>
            <div className="media"><Img name={s.img} alt={s.alt} sizes={s.img === "spa-team" ? "(min-width: 1024px) 160vh, 100vw" : "(min-width: 1024px) 80vh, 100vw"} position={s.pos} /></div>
            <div className="card-tile__body" data-reveal>
              <h2>{s.title}</h2>
              <p>{s.text}</p>
              <span className="link">Explore <Arrow /></span>
            </div>
          </Link>
        ))}
      </section>

      {/* Two spas + transfer */}
      <section className="frame frame--auto places" aria-label="Our spas">
        <div className="places__left">
          <div className="places__map" data-reveal="img">
            <Img name="map" alt="Illustrated map of Labuan Bajo showing the Cocomama Airport Spa and Harbor Spa" sizes="(min-width: 1024px) 54vw, 100vw" />
            <MapPins />
          </div>
          <div className="transfer">
            <div className="transfer__text" data-reveal>
              <h3>Relax. We’ll take you there.</h3>
              <ul>
                <li><Check /> Hotel pickup</li>
                <li><Check /> Return to your hotel</li>
                <li><Check /> Drop-off at Komodo Airport</li>
              </ul>
              <small>Free with any spa treatment, within Labuan Bajo. Book ahead.</small>
              <a className="link" href={wa(WA_HARBOR, "Hi Cocomama, I’d like to arrange a transfer for my treatment.")} target="_blank" rel="noopener noreferrer">
                Arrange a transfer <Arrow />
              </a>
            </div>
            <div className="transfer__img"><Img name="transfer" alt="Driver opening the car door for a spa guest" sizes="(min-width: 1024px) 45vh, 100vw" /></div>
          </div>
        </div>
        <div className="places__right paper">
          <Kinetic text="Two spas, one Cocomama" />
          <p className="lede" data-reveal>Choose the spa that suits your itinerary and book instantly.</p>
          <SpaSwitcher />
        </div>
      </section>

      {/* Closing */}
      <section className="frame frame--last closing" aria-labelledby="closing-h">
        <div className="media" data-parallax>
          <Img name="pink-beach" alt="Aerial view of a woman lying on the pink sand beach of Komodo" sizes="100vw" />
        </div>
        <div className="closing__panel" data-reveal>
          <h2 id="closing-h">Save your body, mind and soul. Save the ocean while doing it.</h2>
          <div className="btns">
            <Link prefetch={false} className="btn btn--light" href="/massage-treatments">Spa menu <Arrow /></Link>
            <Link prefetch={false} className="btn btn--ghost btn--ghost-light" href="/our-products">Our products</Link>
          </div>
        </div>
      </section>
    </>
  );
}
