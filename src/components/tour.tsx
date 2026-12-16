import Link from "next/link";
import { FitHeading } from "./fit-text";
import type { ComponentProps, ReactNode } from "react";
import { Backdrop, type BackdropName } from "./backdrop";

/* Building blocks for the NEW DESIGN screens (Figma file 8txLebzYFtZz9BOyHmcK4v, frame 10:1635). */

export type Tone = "dark" | "light";

/** Phone-width screen with the full-bleed shader backdrop. */
export function TourScreen({
  backdrop,
  headerColor = "orange",
  showHeader = true,
  progress,
  progressColor = "teal",
  children,
}: {
  backdrop: BackdropName;
  headerColor?: HeaderColor;
  showHeader?: boolean;
  /** Where the ball sits on the sign-up progress line. */
  progress?: ProgressStep;
  progressColor?: "teal" | "green";
  children: ReactNode;
}) {
  return (
    <>
      <Backdrop name={backdrop} />
      <main className="relative mx-auto flex min-h-svh w-full max-w-[480px] flex-col px-[38px] pt-[calc(38px+env(safe-area-inset-top))] pb-[calc(66px+env(safe-area-inset-bottom))]">
        {showHeader && <TourHeader color={headerColor} />}
        {progress && <TourProgress step={progress} color={progressColor} />}
        {children}
      </main>
    </>
  );
}

type HeaderColor = "orange" | "green" | "cream";

export function TourHeader({ color = "orange" }: { color?: HeaderColor }) {
  const script = { orange: "text-[#ff7900]", green: "text-[#224917]", cream: "text-cream" }[color];
  const year = { orange: "text-[#ff7900]/85", green: "text-[#234710]/85", cream: "text-cream/85" }[color];
  return (
    <Link href="/" className="flex w-full items-center justify-between whitespace-nowrap text-center text-[30px]" aria-label="Winter Tour 2027 home">
      <span className={`font-script leading-[1.15] ${script}`}>Winter Tour</span>
      <span className={`font-heading leading-[0.62] tracking-[0.3px] ${year}`}>2027</span>
    </Link>
  );
}

/** Ball positions along the progress line (Figma "Group 17" on each sign-up screen). */
const PROGRESS_X = { name: 6.5, display: 92, handle: 152, login: 152, options: 203, confirm: 276, done: 300 } as const;
export type ProgressStep = keyof typeof PROGRESS_X;

/** Sign-up progress: a golf ball rolling along the line toward the hole. */
export function TourProgress({ step, color = "teal" }: { step: ProgressStep; color?: "teal" | "green" }) {
  const x = PROGRESS_X[step];
  const id = `ball-${step}`;
  return (
    <svg
      role="img"
      aria-label={step === "done" ? "Sign-up complete" : "Sign-up progress"}
      viewBox="0 0 310.667 21.3333"
      width="310.667"
      height="21.3333"
      className="mt-[7px] mb-[-28px] ml-[7px] h-auto w-[calc(100%-7px)] max-w-[310.667px] self-start"
      fill="none"
    >
      <path
        d="M2 8.66667C0.89543 8.66667 0 9.5621 0 10.6667C0 11.7712 0.89543 12.6667 2 12.6667V10.6667V8.66667ZM2 10.6667V12.6667H300V10.6667V8.66667H2V10.6667ZM289.333 10.6667C289.333 16.5577 294.109 21.3333 300 21.3333C305.891 21.3333 310.667 16.5577 310.667 10.6667C310.667 4.77563 305.891 0 300 0C294.109 0 289.333 4.77563 289.333 10.6667Z"
        fill={color === "teal" ? "#67BD9F" : "#234710"}
      />
      <g transform={`translate(${x - 276} 0)`}>
        <circle cx="276" cy="10.6667" r="6.5" fill={`url(#${id})`} />
        {[
          [277.182, 14.2121], [280.727, 11.8485], [272.455, 14.2121], [274.818, 15.3939],
          [279.545, 14.2121], [278.364, 11.8485], [274.818, 13.0303],
        ].map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.590909" fill="#B0B0B0" style={{ mixBlendMode: "color-burn" }} />
        ))}
      </g>
      <defs>
        <radialGradient id={id} cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform={`translate(${x - 0.591} 9.48485) rotate(50.7106) scale(8.3984)`}>
          <stop offset="0.346154" stopColor="#FAF2D5" />
          <stop offset="1" stopColor="#C8C1A8" />
        </radialGradient>
      </defs>
    </svg>
  );
}

/** Space between the header and the screen's heading (159px on the 874px-tall frames). */
export function HeadingGap({ size = "lg" }: { size?: "lg" | "md" }) {
  return <div aria-hidden className={size === "lg" ? "h-[clamp(48px,18svh,159px)] shrink-0" : "h-[clamp(40px,8.5svh,73px)] shrink-0"} />;
}

export function TourTitle({ tone = "dark", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <FitHeading className={`font-heading leading-none ${tone === "dark" ? "text-paper" : "text-forest"} ${className}`}>{children}</FitHeading>
  );
}

export function TourLead({ tone = "dark", children, className = "" }: { tone?: Tone; children: ReactNode; className?: string }) {
  return <p className={`text-[15px] leading-[1.5] ${tone === "dark" ? "text-paper" : "text-muted"} ${className}`}>{children}</p>;
}

const fieldLabel = (tone: Tone) => `text-[13px] font-medium uppercase ${tone === "dark" ? "text-paper" : "text-forest"}`;
const fieldBox = (tone: Tone) =>
  `w-full rounded-[12px] border bg-paper/60 px-[14px] py-[12px] text-[16px] text-forest outline-none placeholder:text-forest/50 focus:border-[#ff7900] ${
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
      className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-[16px] p-4 text-[15px] font-medium transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-cream ${
        selected ? "border-2 border-[#ff7900] bg-[#ff7900] text-cream shadow-[0_4px_14px_rgba(255,121,0,0.35)]" : "border-2 border-forest/15 bg-cream/90 text-forest"
      }`}
    >
      <input type="radio" {...props} checked={selected} className="sr-only" />
      <span>{children}</span>
      {/* Radio dot: filled check when chosen, empty ring when not. */}
      <span
        aria-hidden
        className={`flex size-[22px] shrink-0 items-center justify-center rounded-full border-2 ${selected ? "border-cream bg-cream" : "border-forest/35"}`}
      >
        {selected && (
          <svg viewBox="0 0 16 16" className="size-[13px]" fill="none" stroke="#ff7900" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3.5 8.5l3 3 6-7" />
          </svg>
        )}
      </span>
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
