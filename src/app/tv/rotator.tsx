"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Shows one board at a time and moves to the next about every 15 seconds. */
export function Rotator({ titles, children }: { titles: string[]; children: ReactNode[] }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % children.length), 15_000);
    return () => clearInterval(t);
  }, [children.length]);
  // Reload every 10 minutes so new rounds show without anyone touching the TV.
  useEffect(() => {
    const t = setTimeout(() => location.reload(), 10 * 60_000);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <div className="flex-1">{children[i]}</div>
      <div className="flex items-center justify-between">
        <div className="flex gap-3">
          {titles.map((t, n) => (
            <span key={t} className={`rounded-full px-4 py-2 text-[18px] ${n === i ? "bg-rust text-white" : "bg-black/25 text-paper"}`}>
              {t}
            </span>
          ))}
        </div>
        <p className="text-[18px] text-paper">Next major: Frost Delay Invitational · Jan 25 to 31</p>
      </div>
    </>
  );
}
