import type { ReactNode } from "react";
import { AppScreen, PageTitle, PillLink } from "@/components/app";
import { HeadingGap, TourProgress } from "@/components/tour";

/** "You're in!" (Figma 16:795) and "Have a good round, [name]? Let's see it." (17:893). */
export function WelcomeScreen({ title, lead, done = false }: { title: ReactNode; lead?: ReactNode; done?: boolean }) {
  return (
    <AppScreen backdrop="teal" headerColor="cream">
      {done && <TourProgress step="done" color="green" />}
      <HeadingGap />
      <div className="flex flex-col gap-[61px] px-3">
        <div className="flex flex-col gap-2">
          <PageTitle tone="cream">{title}</PageTitle>
          {lead && <p className="text-[14px] leading-[1.4] text-cream">{lead}</p>}
        </div>
        <div className="flex flex-col gap-[14px]">
          <PillLink href="/post" variant="orangeSoft">
            Post your round!
          </PillLink>
          <PillLink href="/boards" variant="glass">
            See the leaderboard
          </PillLink>
        </div>
      </div>
    </AppScreen>
  );
}
