"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ShareButton } from "./share-button";

export type NavTab = "home" | "boards" | "post" | "me";

const box = (on: boolean) =>
  `relative flex shrink-0 items-center justify-center border border-cream ${on ? "bg-orange" : "bg-cream/56 backdrop-blur-[2px]"}`;

/** Bottom nav (Figma "Frame 4", 17:934): home, leaderboards, post a round, profile, share. */
/** True while a text field has focus, i.e. the phone keyboard is likely open. */
function useTyping() {
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    const isField = (el: EventTarget | null) =>
      el instanceof HTMLTextAreaElement ||
      el instanceof HTMLSelectElement ||
      (el instanceof HTMLInputElement && !["radio", "checkbox", "button", "submit", "file", "range"].includes(el.type));
    const onIn = (e: FocusEvent) => isField(e.target) && setTyping(true);
    const onOut = () => setTimeout(() => setTyping(isField(document.activeElement)), 50);
    document.addEventListener("focusin", onIn);
    document.addEventListener("focusout", onOut);
    return () => {
      document.removeEventListener("focusin", onIn);
      document.removeEventListener("focusout", onOut);
    };
  }, []);
  return typing;
}

export function NavBar({ active, shareText }: { active?: NavTab; shareText?: string }) {
  // iOS lifts fixed elements above the keyboard, so tuck the nav away while someone types.
  const typing = useTyping();
  return (
    <nav
      aria-label="Winter Tour"
      aria-hidden={typing || undefined}
      className={`pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[calc(161px+env(safe-area-inset-bottom))] transition-[opacity,transform] duration-150 ${
        typing ? "invisible translate-y-full opacity-0" : ""
      }`}
      style={{
        background:
          "radial-gradient(ellipse max(110%,440px) 161px at 50% 100%, rgba(22,48,15,1) 0%, rgba(22,48,15,0.514) 46%, rgba(22,48,15,0.103) 83%, rgba(22,48,15,0) 100%)",
      }}
    >
      {/* Carry the dark base on below the screen edge so it fills the area behind Safari's toolbar. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-full h-[220px]"
        style={{ background: "linear-gradient(90deg, rgba(22,48,15,0.52) 0%, rgba(22,48,15,1) 50%, rgba(22,48,15,0.52) 100%)" }}
      />
      <div className="pointer-events-auto absolute bottom-[calc(44px+env(safe-area-inset-bottom)*0.5)] left-1/2 flex h-[62px] w-[calc(100%-52px)] max-w-[350px] -translate-x-1/2 items-end justify-between">
        <Link href="/home" aria-label="Home" aria-current={active === "home" ? "page" : undefined} className={`${box(active === "home")} size-[50px] rounded-[9px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/nav-home.svg" alt="" width={27} height={29.67} />
        </Link>
        <Link href="/boards" aria-label="Leaderboards" aria-current={active === "boards" ? "page" : undefined} className={`${box(active === "boards")} size-[50px] rounded-[9px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/nav-star.svg" alt="" width={31.67} height={31.67} />
        </Link>
        <Link href="/post" aria-label="Post a round" aria-current={active === "post" ? "page" : undefined} className={`${box(active === "post")} size-[60px] rounded-[10px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/nav-plus.svg" alt="" width={37.83} height={37.83} />
        </Link>
        <Link href="/me" aria-label="My profile" aria-current={active === "me" ? "page" : undefined} className={`${box(active === "me")} size-[50px] rounded-[9px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/nav-profile.svg" alt="" width={31.67} height={31.67} />
        </Link>
        <ShareButton text={shareText} aria-label="Share" className={`${box(false)} size-[50px] rounded-[9px]`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/nav-share.svg" alt="" width={24.33} height={29.67} />
        </ShareButton>
      </div>
    </nav>
  );
}
