import type { Metadata } from "next";
import Img from "@/components/Img";
import Kinetic from "@/components/Kinetic";
import { Arrow, Phone, Pin, WhatsApp } from "@/components/Icons";
import { CONTACT, WA_AIRPORT, wa } from "@/lib/site";

export const metadata: Metadata = {
  title: "Our Products",
  description: "Reef-safe sunscreen, virgin coconut oil, Flores coffee lip balm, coconut moisturiser and parfum, made by Cocomama in Labuan Bajo.",
};

const PRODUCTS = [
  { name: "Reef-safe sunscreen", text: "SPF 30+ that protects your skin and the ocean at the same time.", img: "sunscreen-hands", pos: "50% 40%", alt: "Hands opening a tin of Cocomama natural sunscreen" },
  { name: "100% virgin coconut oil", text: "Cold-pressed, locally and sustainably sourced, straight from nature to your skin.", img: "coconut-oil", pos: "60% 45%", alt: "Bottle of Cocomama virgin coconut oil" },
  { name: "Flores coffee balm", text: "No more dry lips, on holiday or back home in winter.", img: "lip-balm", pos: "50% 60%", alt: "Cocomama Flores coffee lip balm" },
  { name: "Coconut moisturiser", text: "Pamper your skin after the sun with aloe vera and coconut.", img: "moisturizer", pos: "50% 50%", alt: "Tubes of Cocomama coconut moisturiser" },
  { name: "Solid parfum balm", text: "Nature's fresh scent in your pocket. Long-lasting and easy to touch up.", img: "parfum-balm", pos: "50% 50%", alt: "Cocomama solid parfum balm in hand" },
  { name: "Flores L’essence", text: "Eau de parfum: warm vanilla with tropical notes of a sun-drenched Flores.", img: "parfum", pos: "50% 55%", alt: "Bottle of Flores L’essence eau de parfum" },
] as const;

const order = (p?: string) => wa(WA_AIRPORT, p ? `Hi Cocomama, I’d like to order the ${p}.` : "Hi Cocomama, I’d like to order your products.");

export default function Products() {
  return (
    <>
      <section className="frame frame--first frame--hero split paper" aria-label="Our products">
        <div className="split__text">
          <Kinetic as="h1" text="Made for your skin and for nature" className="h1--long" />
          <p className="lede" data-reveal>
            Visit our shop or order for delivery while you are in town, or anywhere in Indonesia.
          </p>
          <ul className="facts" data-stagger>
            <li><span className="coconut" aria-hidden /> Reef-safe SPF 30+</li>
            <li><span className="coconut" aria-hidden /> Cold-pressed coconut oil</li>
            <li><span className="coconut" aria-hidden /> Delivery across Indonesia</li>
            <li><span className="coconut" aria-hidden /> Reusable packaging</li>
          </ul>
          <div className="btns" data-reveal>
            <a className="btn" href={order()} target="_blank" rel="noopener noreferrer"><WhatsApp /> Order now</a>
            <a className="btn btn--ghost" href="#shelf">All products <Arrow /></a>
          </div>
        </div>
        <div className="split__media" data-reveal="img" data-tilt>
          <Img name="sunscreen-beach" alt="Woman on the beach holding a tin of Cocomama sunscreen" priority sizes="(min-width: 1024px) 55vw, 100vw" position="50% 42%" />
        </div>
      </section>

      <section id="shelf" className="frame pad shelf paper-2" aria-label="Product range">
        <Kinetic text="The Cocomama range" />
        <div className="shelf__grid" data-stagger>
          {PRODUCTS.map((p) => (
            <article className="product" key={p.name}>
              <div className="tile" data-tilt><Img name={p.img} alt={p.alt} sizes={p.img === "moisturizer" ? "(min-width: 1024px) 36vw, 90vw" : "(min-width: 1024px) 22vw, 60vw"} position={p.pos} /></div>
              <div className="product__text">
                <h3>{p.name}</h3>
                <p>{p.text}</p>
                <a className="link" href={order(p.name)} target="_blank" rel="noopener noreferrer">Order <Arrow /></a>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="frame frame--last band dark" aria-label="Visit our shop">
        <div className="band__text">
          <Kinetic text="Visit our shop in Labuan Bajo" />
          <p className="lede" data-reveal>Find the full range at the Cocomama Wellness Centre, or order on WhatsApp for delivery.</p>
          <div className="spa__meta on-dark" data-reveal>
            <div><Pin /> {CONTACT.address}</div>
            <div><Phone /> {CONTACT.airport.phone} (Airport Spa)</div>
            <div><Phone /> {CONTACT.harbor.phone} (Harbor Spa)</div>
          </div>
          <div className="btns" data-reveal>
            <a className="btn btn--light" href={order()} target="_blank" rel="noopener noreferrer"><WhatsApp /> Order now</a>
            <a className="btn btn--ghost" href={CONTACT.maps} target="_blank" rel="noopener noreferrer">Directions <Arrow /></a>
          </div>
        </div>
        <div className="split__media" data-reveal="img" data-tilt>
          <Img name="team-office" alt="The Cocomama shop team in front of the wellness centre" sizes="(min-width: 1024px) 50vw, 100vw" position="50% 30%" />
        </div>
      </section>
    </>
  );
}
