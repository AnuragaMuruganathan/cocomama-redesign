export const WA_AIRPORT = "6282213366233";
export const WA_HARBOR = "6282146067840";

export const wa = (phone: string, text?: string) =>
  `https://api.whatsapp.com/send?phone=${phone}${text ? `&text=${encodeURIComponent(text)}` : ""}`;

export const NAV = [
  { href: "/", label: "Home" },
  { href: "/massage-treatments", label: "Massage" },
  { href: "/yoga-class", label: "Yoga class" },
  { href: "/our-products", label: "Our products" },
  { href: "/save-your-skin-save-the-ocean", label: "Save the ocean" },
  { href: "/about-us", label: "About us" },
] as const;

export const CONTACT = {
  airport: { name: "Cocomama Airport Spa", phone: "+62 822 1336 6233", wa: WA_AIRPORT },
  harbor: { name: "Cocomama Harbor Spa", phone: "+62 821 4606 7840", wa: WA_HARBOR },
  email: "cocomamakomodo@gmail.com",
  address: "Jalan Alo Tanis, Labuan Bajo, Komodo, Manggarai Barat, NTT 86763",
  maps: "https://goo.gl/maps/msEGYgQpGmnivyaH7",
  harborMaps: "https://www.google.com/maps/search/?api=1&query=Eco+Tree+Hotel+Labuan+Bajo",
  instagram: "https://www.instagram.com/cocomama_komodo",
  facebook: "https://www.facebook.com/cocomama_komodo",
};
