import { Suspense } from "react";
import { BoardSkeleton, LiveBoard } from "@/components/live-board";
import { ButtonLink, Eyebrow, Lead, Screen, ScreenHeader, Title } from "@/components/ui";

export default function Home() {
  return (
    <Screen>
      <ScreenHeader />
      <Eyebrow>Winter Tour 2027</Eyebrow>
      <Title>Post your round and see where you stand</Title>
      <Lead>Four boards run all season. One round can count on more than one board.</Lead>
      <section className="flex flex-col gap-2 rounded-[16px] border border-line bg-paper p-4">
        <h2 className="text-[12px] font-medium tracking-[0.72px] text-muted uppercase">Tour standings · this month</h2>
        <Suspense fallback={<BoardSkeleton rows={3} />}>
          <LiveBoard board="tour" limit={3} />
        </Suspense>
      </section>
      <div className="flex-1" />
      <ButtonLink href="/post">Post a round</ButtonLink>
      <ButtonLink href="/boards/tour" variant="secondary">
        See the leaderboards
      </ButtonLink>
      <ButtonLink href="/login" variant="link">
        Log in to my profile
      </ButtonLink>
    </Screen>
  );
}
