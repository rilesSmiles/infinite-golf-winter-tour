import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { BOARDS, type BoardId, type Standing } from "@/lib/tour";

/** Phone-width page shell. Fills the phone; centred card on bigger screens. */
export function Screen({ children }: { children: ReactNode }) {
  return (
    <main className="mx-auto flex min-h-svh w-full max-w-[480px] flex-col gap-4 bg-white p-5 sm:my-8 sm:min-h-0 sm:rounded-[32px] sm:border sm:border-line">
      {children}
    </main>
  );
}

export function ScreenHeader() {
  return (
    <div className="flex items-center justify-between text-[11px] tracking-[1.32px] uppercase">
      <Link href="/" className="font-medium text-rust">
        Infinite Golf
      </Link>
      <span className="text-muted">Winter Tour</span>
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-[12px] font-medium tracking-[1.2px] text-rust uppercase">{children}</p>;
}

export function Title({ children }: { children: ReactNode }) {
  return <h1 className="font-heading text-[30px] leading-[1.15] text-forest">{children}</h1>;
}

export function Lead({ children, small = false }: { children: ReactNode; small?: boolean }) {
  return <p className={`${small ? "text-[13px]" : "text-[15px]"} leading-[1.5] text-muted`}>{children}</p>;
}

const buttonStyles = {
  primary: "bg-fairway text-paper px-5 py-[15px]",
  secondary: "border-[1.5px] border-fairway text-fairway px-5 py-[15px]",
  link: "text-rust underline py-1.5",
};

type ButtonStyle = keyof typeof buttonStyles;

export function ButtonLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: ButtonStyle }) {
  return (
    <Link
      {...props}
      className={`flex w-full items-center justify-center rounded-full text-[15px] font-medium ${buttonStyles[variant]} ${className}`}
    />
  );
}

export function Button({ variant = "primary", className = "", ...props }: ComponentProps<"button"> & { variant?: ButtonStyle }) {
  return (
    <button
      {...props}
      className={`flex w-full items-center justify-center rounded-full text-[15px] font-medium disabled:opacity-50 ${buttonStyles[variant]} ${className}`}
    />
  );
}

export function MemberBadge() {
  return (
    <span className="shrink-0 rounded-full border border-fairway bg-cream px-2 py-[3px] text-[10px] font-medium tracking-[0.8px] text-fairway uppercase">
      Member
    </span>
  );
}

export function BoardRow({ row }: { row: Standing }) {
  return (
    <li className="flex items-center gap-3 rounded-[14px] bg-white px-3.5 py-3">
      <span className="w-[26px] shrink-0 font-heading text-[18px] text-rust">{row.rank}</span>
      <span className="min-w-0 flex-1 truncate text-[15px] font-medium text-forest">{row.player.displayName}</span>
      {row.member && <MemberBadge />}
      <span className="shrink-0 font-heading text-[18px] font-bold text-fairway">{row.value}</span>
    </li>
  );
}

export function BoardTabs({ active }: { active: BoardId }) {
  return (
    <nav aria-label="Leaderboards" className="-mx-5 flex gap-1.5 overflow-x-auto px-5">
      {BOARDS.map((b) => (
        <Link
          key={b.id}
          href={`/boards/${b.id}`}
          aria-current={b.id === active ? "page" : undefined}
          className={`shrink-0 rounded-full px-2.5 py-2 text-[12px] font-medium ${
            b.id === active ? "bg-forest text-paper" : "bg-cream text-forest"
          }`}
        >
          {b.tab}
        </Link>
      ))}
    </nav>
  );
}

export function Field({ label, hint, ...props }: ComponentProps<"input"> & { label: string; hint?: string }) {
  return (
    <label className="flex flex-col gap-1.5 text-[13px] text-muted">
      {label}
      <input
        {...props}
        className="rounded-[12px] border border-line bg-white px-3 py-3 text-[15px] text-forest outline-none focus:border-fairway"
      />
      {hint && <span className="text-[12px]">{hint}</span>}
    </label>
  );
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="rounded-[16px] border border-line bg-paper p-3 text-[13px] leading-[1.5] text-forest">{children}</p>;
}
