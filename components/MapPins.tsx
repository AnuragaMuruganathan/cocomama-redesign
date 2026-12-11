"use client";
import { setSpa, useSpa } from "@/lib/spaStore";

/** Hotspots over the two spa markers drawn on the illustrated map (positions in % of the map). */
const PINS = [
  { label: "Show the Airport Spa", x: 74.6, y: 24.2 },
  { label: "Show the Harbor Spa", x: 45.3, y: 56.1 },
];

export default function MapPins() {
  const active = useSpa();
  return (
    <>
      {PINS.map((p, i) => (
        <button
          key={p.label}
          type="button"
          className="mpin"
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          aria-label={p.label}
          aria-pressed={i === active}
          aria-controls="spa-panel"
          onClick={() => setSpa(i)}
        />
      ))}
    </>
  );
}
