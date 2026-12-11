"use client";
import { useState } from "react";
import Img from "./Img";

/** The printed massage menu with an English / Chinese switch (CSS crossfade). */
export default function PosterLang() {
  const [lang, setLang] = useState<"en" | "cn">("en");
  return (
    <div className="poster" data-reveal data-lang={lang}>
      <div className="media poster__en" aria-hidden={lang !== "en"}>
        <Img name="menu-en" alt="Cocomama massage menu in English with prices" sizes="(min-width: 1024px) 50vh, 50vw" position="top" />
      </div>
      <div className="media poster__cn" aria-hidden={lang !== "cn"}>
        <Img name="menu-cn" alt="可可妈妈按摩菜单: Cocomama massage menu in Chinese" sizes="(min-width: 1024px) 50vh, 50vw" position="top" />
      </div>
      <div className="lang" role="group" aria-label="Menu language">
        <button aria-pressed={lang === "en"} onClick={() => setLang("en")}>EN</button>
        <button aria-pressed={lang === "cn"} onClick={() => setLang("cn")} lang="zh">中文</button>
      </div>
    </div>
  );
}
