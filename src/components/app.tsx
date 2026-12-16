import Link from "next/link";
import { FitHeading } from "./fit-text";
import type { ComponentProps, ReactNode } from "react";
import { Backdrop, type BackdropName } from "./backdrop";
import { NavBar, type NavTab } from "./nav-bar";
import { TourHeader } from "./tour";
import { dateShort, hourShort, type Standing } from "@/lib/tour";

/* Logged-in screens from the NEW DESIGN frame: Home page (17:1020), account page (17:1056),
   "You're in!" (16:795) and "Have a good round" (17:893). */

/** Screen with the nav bar (Frame 4, 17:934) along the bottom. */
export function AppScreen({
  backdrop = "home",
  active,
  headerColor = "orange",
  shareText,
  children,
}: {
  backdrop?: BackdropName;
  active?: NavTab;
  headerColor?: "orange" | "green" | "cream";
  shareText?: string;
  children: ReactNode;
}) {
  return (
    <>
      <Backdrop name={backdrop} />
      <main className="relative mx-auto flex min-h-svh w-full max-w-[480px] flex-col px-[26px] pt-[calc(38px+env(safe-area-inset-top))] pb-[190px]">
        <TourHeader color={headerColor} />
        {children}
      </main>
      <NavBar active={active} shareText={shareText} />
    </>
  );
}

/** "YOUR PLACEMENTS", "LEADERBOARDS", "YOUR ROUNDS". */
export function SectionLabel({ color = "teal", children, className = "" }: { color?: "teal" | "orange"; children: ReactNode; className?: string }) {
  return (
    <h2 className={`text-[20px] leading-none font-medium uppercase ${color === "teal" ? "text-teal" : "text-orange"} ${className}`}>{children}</h2>
  );
}

export function PageTitle({ children, tone = "dark", className = "" }: { children: ReactNode; tone?: "dark" | "cream"; className?: string }) {
  return (
    <FitHeading className={`font-heading leading-none ${tone === "dark" ? "text-forest" : "text-cream"} ${className}`}>{children}</FitHeading>
  );
}

const pill = {
  orange: "bg-orange text-cream",
  orangeSoft: "bg-orange/92 text-cream",
  green: "bg-fairway text-cream",
  teal: "bg-teal/52 text-forest",
  maroon: "bg-maroon text-cream",
  glass: "border border-cream/40 bg-paper/20 text-forest backdrop-blur-[2px]",
} as const;
export type PillVariant = keyof typeof pill;
const pillBase = "flex h-[47px] w-full items-center justify-center rounded-full px-5 font-heading text-[20px] whitespace-nowrap disabled:opacity-60";

export function PillLink({ variant = "orange", className = "", ...props }: ComponentProps<typeof Link> & { variant?: PillVariant }) {
  return <Link {...props} className={`${pillBase} ${pill[variant]} ${className}`} />;
}

export function PillButton({ variant = "orange", className = "", ...props }: ComponentProps<"button"> & { variant?: PillVariant }) {
  return <button {...props} className={`${pillBase} ${pill[variant]} ${className}`} />;
}

/** The big "#12" in placement cards and the #1 row. */
export function RankNumber({ rank, size = 72 }: { rank: number | null; size?: 72 | 35 }) {
  if (rank === null) return <span className={`font-heading leading-none text-orange/60 ${size === 72 ? "text-[56px]" : "text-[30px]"}`}>–</span>;
  return (
    <span className="leading-none whitespace-nowrap text-orange">
      <span className={`font-heading ${size === 72 ? "text-[36px]" : "text-[35px]"}`}>#</span>
      <span className={`font-heading font-bold ${size === 72 ? "text-[72px]" : "text-[35px]"}`}>{rank}</span>
    </span>
  );
}

const cardBox = (highlight: boolean) =>
  `rounded-[12px] border p-3 ${highlight ? "border-teal bg-teal/44" : "border-line bg-line/25"}`;

/** "Winter Tour / January course  #38" (17:1446). */
export function WidePlacement({ title, sub, rank, highlight = false }: { title: string; sub: string; rank: number | null; highlight?: boolean }) {
  return (
    <div className={`flex h-[88px] items-start justify-between ${cardBox(highlight)}`}>
      <p className="font-medium uppercase">
        <span className="block text-[23px] leading-none text-fairway/88">{title}</span>
        <span className="block text-[14px] leading-none text-fairway/65">{sub}</span>
      </p>
      <span className="self-end">
        <RankNumber rank={rank} />
      </span>
    </div>
  );
}

/** "IRON MAN  #12" (17:1393). */
export function SmallPlacement({ title, rank, highlight = false }: { title: string; rank: number | null; highlight?: boolean }) {
  return (
    <div className={`flex h-[103px] flex-1 flex-col justify-between ${cardBox(highlight)}`}>
      <p className="text-[14px] leading-none font-medium text-fairway/65 uppercase">{title}</p>
      <span className="self-end">
        <RankNumber rank={rank} />
      </span>
    </div>
  );
}

/** "5 / ROUNDS SUBMITTED" on the account page (17:1123). */
export function StatCard({ value, label }: { value: ReactNode; label: ReactNode }) {
  return (
    <div className="flex h-[123px] flex-1 flex-col justify-between rounded-[12px] border border-line bg-line/25 p-[10px]">
      <span className="font-heading text-[72px] leading-none font-bold text-orange">{value}</span>
      <span className="text-[14px] leading-none font-medium text-fairway/65 uppercase">{label}</span>
    </div>
  );
}

/** Second line of a leaderboard row: when the counting round was played. */
export function standingDetail(row: Standing, unit: "score" | "rounds") {
  const when = `${hourShort(row.round.startHour)} • ${dateShort(row.round.playedOn)}`;
  return unit === "rounds" ? `${row.value} ${row.value === 1 ? "round" : "rounds"} • last ${dateShort(row.round.playedOn)}` : `Shot ${row.value} • ${when}`;
}

/** First place (component "Top 3", 17:1463). */
export function TopRow({ row, unit, me = false }: { row: Standing; unit: "score" | "rounds"; me?: boolean }) {
  return (
    <li className="relative mb-[-10px] flex items-start justify-between rounded-[12px] border border-teal bg-teal/25 p-3">
      <p className="min-w-0 font-medium uppercase">
        <span className="block truncate text-[18px] leading-[1.15] text-orange">
          {row.player.displayName}
          {me && <span className="sr-only"> (you)</span>}
        </span>
        <span className="block text-[14px] leading-[1.15] text-fairway/65">{standingDetail(row, unit)}</span>
      </p>
      <RankNumber rank={row.rank} size={35} />
    </li>
  );
}

/** Every other place (component "Leaderboard", 17:1839). Rows tuck 10px under the one above. */
export function LeaderRow({ row, unit, me = false, last = false }: { row: Standing; unit: "score" | "rounds"; me?: boolean; last?: boolean }) {
  return (
    <li className={`relative flex h-[61px] items-end ${last ? "" : "mb-[-10px]"}`}>
      <div
        className={`flex h-full flex-1 items-end justify-between rounded-b-[15px] border-b border-fairway/58 px-3 pt-2 pb-[5px] ${
          me ? "bg-orange/15" : "bg-line/25"
        }`}
      >
        <p className="min-w-0 font-medium uppercase">
          <span className={`block truncate text-[16px] leading-[1.15] ${me ? "text-orange" : "text-fairway/88"}`}>
            {row.player.displayName}
            {me && <span className="sr-only"> (you)</span>}
          </span>
          <span className="block text-[12px] leading-[1.15] text-fairway/65">{standingDetail(row, unit)}</span>
        </p>
        <span className="font-heading text-[30px] leading-none text-teal">{row.rank}</span>
      </div>
    </li>
  );
}

export function BoardRows({ rows, unit, meId, empty = "No rounds yet. Post the first one!" }: { rows: Standing[]; unit: "score" | "rounds"; meId?: string; empty?: string }) {
  if (rows.length === 0) return <p className="py-6 text-center text-[15px] text-fairway/65">{empty}</p>;
  return (
    <ol className="flex flex-col">
      {rows.map((row, i) =>
        row.rank === 1 ? (
          <TopRow key={row.player.id} row={row} unit={unit} me={row.player.id === meId} />
        ) : (
          <LeaderRow key={row.player.id} row={row} unit={unit} me={row.player.id === meId} last={i === rows.length - 1} />
        ),
      )}
    </ol>
  );
}

/** One board on the home page carousel (17:1817). */
export function BoardCard({ title, href, rows, unit, meId }: { title: string; href: string; rows: Standing[]; unit: "score" | "rounds"; meId?: string }) {
  return (
    <section className="flex flex-col gap-[10px] rounded-[15px] border border-line bg-line/25 px-2 pt-[10px] pb-2">
      <div className="flex items-end justify-between gap-2 px-1">
        <h3 className="font-heading text-[32px] leading-[0.9] text-fairway">{title}</h3>
        <Link href={href} className="shrink-0 text-[14px] leading-none font-medium text-teal underline underline-offset-2">
          See all &rarr;
        </Link>
      </div>
      <BoardRows rows={rows} unit={unit} meId={meId} />
    </section>
  );
}

/** "Sat, Jan 23 · January course / Tour · Iron Man · Night Owl  71" (Round row). */
export function RoundRow({
  title,
  sub,
  score,
  href,
  tone = "sand",
}: {
  title: string;
  sub: string;
  score: number;
  href?: string;
  tone?: "sand" | "white";
}) {
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
        <span className="truncate text-[18px] font-medium text-forest">{title}</span>
        <span className="truncate text-[14px] text-muted">{sub}</span>
      </span>
      <span className="font-heading text-[20px] text-orange">{score}</span>
    </>
  );
  const cls = `flex items-center gap-3 rounded-[14px] border border-line px-[14px] py-3 ${tone === "sand" ? "bg-sand" : "bg-white/54"}`;
  return <li>{href ? <Link href={href} className={cls}>{body}</Link> : <div className={cls}>{body}</div>}</li>;
}
