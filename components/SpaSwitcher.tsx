"use client";
import { useRef, type KeyboardEvent } from "react";
import { setSpa as setActive, useSpa } from "@/lib/spaStore";
import { CONTACT, wa } from "@/lib/site";
import { Arrow, Phone, Pin, WhatsApp } from "./Icons";

const SPAS = [
  {
    id: "airport",
    tab: "Airport Spa",
    name: "Cocomama Airport Spa",
    text: "Our main and largest sanctuary. Ideal for full treatments, pre-flight relaxation or recovery after you land.",
    where: "Jalan Alo Tanis, near Komodo Airport",
    phone: CONTACT.airport.phone,
    wa: CONTACT.airport.wa,
    map: CONTACT.maps,
  },
  {
    id: "harbor",
    tab: "Harbor Spa",
    name: "Cocomama Harbor Spa",
    text: "Our smaller waterfront spa inside the trusted Eco Tree Hotel, close to the harbour. Home of our yoga classes.",
    where: "Inside Hotel Eco Tree, waterfront Labuan Bajo",
    phone: CONTACT.harbor.phone,
    wa: CONTACT.harbor.wa,
    map: CONTACT.harborMaps,
  },
];

/**
 * ARIA tabs: arrow keys, Home/End and a roving tabindex. The pill slides with a CSS transform.
 * The choice is shared with the map pins, so clicking a pin switches the tab too.
 */
export default function SpaSwitcher() {
  const active = useSpa();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const spa = SPAS[active];

  const onKey = (e: KeyboardEvent) => {
    const last = SPAS.length - 1;
    const next = { ArrowRight: active === last ? 0 : active + 1, ArrowLeft: active === 0 ? last : active - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <div className="switch" role="tablist" aria-label="Choose a spa" data-active={active} onKeyDown={onKey}>
        <span className="pill" aria-hidden />
        {SPAS.map((s, i) => (
          <button
            key={s.id}
            ref={(el) => { tabs.current[i] = el; }}
            role="tab"
            id={`tab-${s.id}`}
            aria-selected={i === active}
            aria-controls="spa-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
          >
            <span>{s.tab}</span>
          </button>
        ))}
      </div>
      <div id="spa-panel" role="tabpanel" aria-labelledby={`tab-${spa.id}`} className="spa" key={spa.id}>
        <h3>{spa.name}</h3>
        <p className="lede">{spa.text}</p>
        <div className="spa__meta">
          <div><Pin /> {spa.where}</div>
          <div><Phone /> {spa.phone}</div>
        </div>
        <div className="btns">
          <a className="btn" href={wa(spa.wa, `Hi ${spa.name}, I’d like to book a treatment.`)} target="_blank" rel="noopener noreferrer">
            <WhatsApp /> Book at {spa.tab}
          </a>
          <a className="btn btn--ghost" href={spa.map} target="_blank" rel="noopener noreferrer">
            Directions <Arrow />
          </a>
        </div>
      </div>
    </>
  );
}
