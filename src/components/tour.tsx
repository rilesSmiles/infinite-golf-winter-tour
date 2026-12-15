import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { Backdrop, type BackdropName } from "./backdrop";

/* Building blocks for the NEW DESIGN screens (Figma file 8txLebzYFtZz9BOyHmcK4v, frame 10:1635). */

export type Tone = "dark" | "light";

/** Phone-width screen with the full-bleed shader backdrop. */
export function TourScreen({
  backdrop,
  headerColor = "orange",
  showHeader = true,
  children,
}: {
  backdrop: BackdropName;
  headerColor?: "orange" | "green";
  showHeader?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <Backdrop name={backdrop} />
      <main className="relative mx-auto flex min-h-dvh w-full max-w-[402px] flex-col px-[38px] pt-[38px] pb-[66px]">
        {showHeader && <TourHeader color={headerColor} />}
        {children}
      </main>
    </>
  );
}

export function TourHeader({ color = "orange" }: { color?: "orange" | "green" }) {
  const script = color === "orange" ? "text-[#ff7900]" : "text-[#224917]";
  const year = color === "orange" ? "text-[#ff7900]/85" : "text-[#234710]/85";
  return (
    <Link href="/" className="flex w-full items-center justify-between whitespace-nowrap text-center text-[30px]" aria-label="Winter Tour 2027 home">
      <span className={`font-script leading-[1.15] ${script}`}>Winter Tour</span>
      <span className={`font-heading leading-[0.62] tracking-[0.3px] ${year}`}>2027</span>
    </Link>
  );
}

/** Space between the header and the screen's heading (159px on the 874px-tall frames). */
export function HeadingGap({ size = "lg" }: { size?: "lg" | "md" }) {
  return <div aria-hidden className={size === "lg" ? "h-[clamp(48px,18dvh,159px)] shrink-0" : "h-[clamp(40px,8.5dvh,73px)] shrink-0"} />;
}

export function TourTitle({ tone = "dark", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <h1 className={`font-heading text-[40px] leading-none ${tone === "dark" ? "text-paper" : "text-forest"} ${className}`}>{children}</h1>
  );
}

export function TourLead({ tone = "dark", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <p className={`text-[15px] leading-[1.5] ${tone === "dark" ? "text-paper" : "text-muted"} ${className}`}>{children}</p>;
}

const fieldLabel = (tone: Tone) => `text-[13px] font-medium uppercase ${tone === "dark" ? "text-paper" : "text-forest"}`;
const fieldBox = (tone: Tone) =>
  `w-full rounded-[12px] border bg-paper/60 px-[14px] py-[13px] text-[15px] text-forest outline-none placeholder:text-forest/50 focus:border-[#ff7900] ${
    tone === "dark" ? "border-paper" : "border-fairway/45"
  }`;

export function TourField({ label, tone = "dark", ...props }: ComponentProps<"input"> & { label: string; tone?: Tone }) {
  return (
    <label className="flex w-full flex-col gap-[6px]">
      <span className={fieldLabel(tone)}>{label}</span>
      <input {...props} className={fieldBox(tone)} />
    </label>
  );
}

export function TourSelect({ label, tone = "light", children, ...props }: ComponentProps<"select"> & { label: string; tone?: Tone }) {
  return (
    <label className="flex w-full flex-col gap-[6px]">
      <span className={fieldLabel(tone)}>{label}</span>
      <span className="relative">
        <select {...props} className={`${fieldBox(tone)} appearance-none pr-9`}>
          {children}
        </select>
        <span aria-hidden className="pointer-events-none absolute top-1/2 right-[14px] -translate-y-1/2 text-[10px] text-forest">
          ▾
        </span>
      </span>
    </label>
  );
}

/** Frosted pill button that sits at the bottom of the sign-up screens. */
export const glassButton =
  "flex w-full items-center justify-center rounded-full border border-paper/35 bg-paper/20 px-5 py-[10px] font-heading text-[20px] text-forest backdrop-blur-[2px] disabled:opacity-60";

export function GlassButton({ className = "", ...props }: ComponentProps<"button">) {
  return <button {...props} className={`${glassButton} ${className}`} />;
}

export function SolidButtonLink({ className = "", ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      {...props}
      className={`flex w-full items-center justify-center rounded-full px-5 py-[10px] font-heading text-[21px] ${className}`}
    />
  );
}

export function TextLink({ tone = "dark", className = "", ...props }: ComponentProps<typeof Link> & { tone?: Tone }) {
  return (
    <Link
      {...props}
      className={`py-[6px] text-[15px] font-medium underline underline-offset-2 ${tone === "dark" ? "text-cream" : "text-forest"} ${className}`}
    />
  );
}

export function TextButton({ tone = "dark", className = "", ...props }: ComponentProps<"button"> & { tone?: Tone }) {
  return (
    <button
      {...props}
      className={`py-[6px] text-[15px] font-medium underline underline-offset-2 disabled:opacity-50 ${tone === "dark" ? "text-cream" : "text-forest"} ${className}`}
    />
  );
}

/** Option card (name style choice). */
export function OptionCard({ selected, children, ...props }: ComponentProps<"input"> & { selected: boolean; children: ReactNode }) {
  return (
    <label
      className={`flex w-full cursor-pointer rounded-[16px] bg-cream/90 p-4 text-[15px] font-medium text-forest ${
        selected ? "border-2 border-[#ff7900]" : "border border-line"
      }`}
    >
      <input type="radio" {...props} checked={selected} className="sr-only" />
      {children}
    </label>
  );
}

export function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex w-full cursor-pointer items-center gap-3">
      <span className="flex-1 text-[14px] leading-[1.4] text-paper">{children}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={`relative h-[26px] w-[44px] shrink-0 rounded-[13px] transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-paper ${
          checked ? "bg-[#ff7900]" : "bg-paper/35"
        }`}
      >
        <span className={`absolute top-[3px] size-[20px] rounded-full bg-white transition-[left] ${checked ? "left-[21px]" : "left-[3px]"}`} />
      </span>
    </label>
  );
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex w-full cursor-pointer items-start gap-[10px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden
        className={`relative size-[20px] shrink-0 overflow-clip rounded-[6px] border-[1.5px] border-fairway peer-focus-visible:outline-2 peer-focus-visible:outline-paper ${
          checked ? "bg-fairway" : "bg-cream"
        }`}
      >
        {checked && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/brand/icon-check.svg" alt="" width={14} height={14} className="absolute top-[1.5px] left-[1.5px]" />
        )}
      </span>
      <span className="flex-1 text-[14px] leading-[1.4] text-cream">{children}</span>
    </label>
  );
}

export function FormError({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="rounded-[12px] bg-forest/80 px-3 py-2 text-[14px] leading-[1.4] text-cream">
      {children}
    </p>
  );
}
