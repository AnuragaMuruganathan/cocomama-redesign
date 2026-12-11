/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { CONTACT, NAV, wa } from "@/lib/site";
import { Facebook, Instagram } from "./Icons";
import FooterFit from "./FooterFit";

export default function Footer() {
  return (
    <footer className="footer" id="footer">
      <FooterFit />
      <div className="footer__grid">
        <div className="footer__brand">
          <Link prefetch={false} href="/" aria-label="Cocomama home">
            <img src="/img/logo.webp" alt="Cocomama" width={576} height={141} loading="lazy" />
          </Link>
          <p>Natural skincare, massage and yoga in Labuan Bajo, Flores.</p>
          <div className="social">
            <a href={CONTACT.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram"><Instagram /></a>
            <a href={CONTACT.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook"><Facebook /></a>
          </div>
        </div>
        <div>
          <p className="footer__title">Explore</p>
          <div className="footer__links">
            {NAV.map((n) => <Link prefetch={false} key={n.href} href={n.href}>{n.label}</Link>)}
          </div>
        </div>
        <div>
          <p className="footer__title">Contact</p>
          <div className="footer__list">
            <a href={wa(CONTACT.airport.wa)} target="_blank" rel="noopener noreferrer">Airport Spa {CONTACT.airport.phone}</a>
            <a href={wa(CONTACT.harbor.wa)} target="_blank" rel="noopener noreferrer">Harbor Spa {CONTACT.harbor.phone}</a>
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </div>
        </div>
        <div>
          <p className="footer__title">Visit</p>
          <div className="footer__list">
            <a href={CONTACT.maps} target="_blank" rel="noopener noreferrer">Cocomama Wellness Centre</a>
            <span>{CONTACT.address}</span>
          </div>
        </div>
      </div>
      <div className="footer__base">
        <span>© {new Date().getFullYear()} Cocomama. All rights reserved.</span>
        <span>Save your skin, save the ocean.</span>
      </div>
    </footer>
  );
}
