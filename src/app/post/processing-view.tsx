import type { ReactNode } from "react";
import { NavBar } from "@/components/nav-bar";
import { HeadingGap, TourLead, TourScreen, TourTitle } from "@/components/tour";

export type CheckState = "done" | "waiting";

export const ROUND_CHECKS = ["Course matches", "Score matches", "Date and start time look right"] as const;

/** "We're processing your round" (Figma 10:1583). Also used for each round's status page. */
export function ProcessingView({
  photoUrl,
  title = (
    <>
      We&rsquo;re processing
      <br />
      your round
    </>
  ),
  lead = "This usually takes a few seconds.",
  checks = "waiting",
  children,
  footer,
}: {
  photoUrl?: string;
  title?: ReactNode;
  lead?: ReactNode;
  checks?: CheckState | null;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <TourScreen backdrop="cream">
      <HeadingGap size="md" />
      <TourTitle tone="light" className="tracking-[-0.8px]">
        {title}
      </TourTitle>
      <TourLead tone="light" className="mt-3">
        {lead}
      </TourLead>
      <div className="relative mt-[22px] flex h-[170px] flex-col items-center justify-center gap-[10px] overflow-clip rounded-[16px] border-[1.5px] border-dashed border-rust bg-cream">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt="Your scorecard photo" className="absolute inset-0 size-full object-cover" />
        ) : (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/icon-camera.svg" alt="" width={32} height={32} />
            <span className="text-[13px] text-muted">Scorecard photo</span>
          </>
        )}
      </div>
      {checks && (
        <ul className="mt-[22px] flex flex-col gap-[15px]">
          {ROUND_CHECKS.map((label) => (
            <li key={label} className="flex items-center gap-[10px] text-[15px] text-forest">
              {checks === "done" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/brand/icon-check-circle.svg" alt="" width={20} height={20} />
              ) : (
                <span aria-hidden className="size-[20px] shrink-0 animate-pulse rounded-full border-2 border-fairway/40" />
              )}
              <span>
                {label}
                {checks === "waiting" && <span className="sr-only"> (checking)</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {children}
      <div className="min-h-10 flex-1" />
      {footer && <div className="flex justify-end">{footer}</div>}
      <div aria-hidden className="h-[110px] shrink-0" />
      <NavBar active="post" />
    </TourScreen>
  );
}
