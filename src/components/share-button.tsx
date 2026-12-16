"use client";

import { useState, type ComponentProps } from "react";

const DEFAULT_TEXT = "I'm playing the Infinite Golf Winter Tour. Post your rounds and see the leaderboards:";

/** Opens the phone's share sheet; copies the link where there isn't one. */
export function ShareButton({ text = DEFAULT_TEXT, children, ...props }: ComponentProps<"button"> & { text?: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = `${window.location.origin}/`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Winter Tour 2027 | Infinite Golf", text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Closing the share sheet throws; nothing to do.
    }
  }
  return (
    <button type="button" onClick={share} {...props}>
      {children}
      <span role="status" className={copied ? "absolute -top-8 left-1/2 -translate-x-1/2 rounded-full bg-forest px-3 py-1 text-[12px] whitespace-nowrap text-cream" : "sr-only"}>
        {copied ? "Link copied" : ""}
      </span>
    </button>
  );
}
