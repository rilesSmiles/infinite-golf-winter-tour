import { connection } from "next/server";
import { Suspense } from "react";
import { MemberBadge } from "@/components/ui";
import { getStandings } from "@/lib/data";
import { BOARDS } from "@/lib/tour";
import { Rotator } from "./rotator";

export const metadata = { title: "Winter Tour 2027 · Lounge TV", robots: { index: false } };

const SUBTITLES: Record<string, string> = {
  tour: "Best 18-hole round · course of the month",
  "iron-man": "Most rounds posted this tour",
  "night-owl": "Best round started midnight to 6 AM",
  "members-cup": "Best round by a confirmed member",
};

async function Boards() {
  await connection();
  const all = await Promise.all(BOARDS.map((b) => getStandings(b.id)));
  return (
    <Rotator titles={BOARDS.map((b) => b.title)}>
      {BOARDS.map((b, n) => (
        <section key={b.id} className="flex flex-col gap-6">
          <div>
            <h1 className="font-heading text-[96px] leading-none font-bold">{b.title}</h1>
            <p className="mt-4 text-[26px] text-paper/90">{SUBTITLES[b.id]}</p>
          </div>
          <ol className="grid grid-flow-col grid-cols-2 grid-rows-5 gap-x-8 gap-y-3">
            {all[n].slice(0, 10).map((row) => (
              <li key={row.player.id} className="flex items-center gap-6 rounded-[14px] bg-black/25 px-7 py-4 text-[34px]">
                <span className="w-14 font-heading text-rust">{row.rank}</span>
                <span className="flex-1 truncate">{row.player.displayName}</span>
                {row.member && <MemberBadge />}
                <span className="font-heading font-bold">{row.value}</span>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </Rotator>
  );
}

export default function TV() {
  return (
    <div className="flex h-dvh flex-col gap-8 bg-fairway px-24 py-16 text-paper">
      <div className="flex items-center justify-between text-[20px]">
        <p className="tracking-[3px] text-rust uppercase">Infinite Golf · Winter Tour 2027</p>
        <p>Post your round: scan the QR code in your bay</p>
      </div>
      <Suspense fallback={<div className="flex-1" />}>
        <Boards />
      </Suspense>
    </div>
  );
}
