import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import {
  AppScreen,
  BoardCard,
  PageTitle,
  PillLink,
  RoundRow,
  SectionLabel,
  SmallPlacement,
  WidePlacement,
} from "@/components/app";
import { Carousel } from "@/components/carousel";
import { ShareButton } from "@/components/share-button";
import { getPlayerOverview } from "@/lib/player-data";
import { requirePlayer } from "@/lib/session";
import { monthName } from "@/lib/tour";

export const metadata = { title: "Home | Winter Tour 2027" };

const SHORT_TITLE: Record<string, string> = { tour: "Winter Tour", "iron-man": "Iron Man", "night-owl": "Night Owl", "members-cup": "Members' Cup" };

/** Home page (Figma 17:1020). */
async function Dashboard() {
  await connection();
  const me = await requirePlayer("/home");
  const o = await getPlayerOverview(me);
  const board = (id: string) => o.boards.find((b) => b.id === id)!;
  const tour = board("tour");
  const small = o.boards.filter((b) => b.id === "iron-man" || b.id === "night-owl" || (b.id === "members-cup" && me.memberStatus === "confirmed"));
  // Highlight the player's best spot among the smaller boards.
  const ranked = small.filter((b) => b.myRank !== null);
  const best = ranked.length ? ranked.reduce((a, b) => (b.myRank! < a.myRank! ? b : a)).id : null;

  const placed = o.boards.filter((b) => b.myRank !== null);
  const shareText = placed.length
    ? `I'm ${placed.map((b) => `#${b.myRank} on ${SHORT_TITLE[b.id]}`).join(", ")} on the Infinite Golf Winter Tour. Come catch me:`
    : undefined;

  const name = me.firstName || me.displayName;
  return (
    <AppScreen active="home" shareText={shareText}>
      <div className="mt-9 flex flex-col gap-[30px]">
        <div className="flex flex-col gap-[9px]">
          <PageTitle>Good to see you{name ? `, ${name}` : ""}!</PageTitle>
          <div className="flex gap-3">
            <PillLink href="/post" variant="orange" className="flex-1">
              Add a round
            </PillLink>
            <ShareButton
              text={shareText}
              className="relative flex h-[47px] flex-1 items-center justify-center rounded-full bg-fairway px-5 font-heading text-[20px] whitespace-nowrap text-cream"
            >
              Share stats!
            </ShareButton>
          </div>
        </div>

        <section className="flex flex-col gap-[14px]">
          <SectionLabel>Your placements</SectionLabel>
          <WidePlacement title="Winter Tour" sub={`${monthName(o.month)} course`} rank={tour.myRank} />
          <div className="flex gap-2">
            {small.map((b) => (
              <SmallPlacement key={b.id} title={SHORT_TITLE[b.id]} rank={b.myRank} highlight={b.id === best} />
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <SectionLabel color="orange">Leaderboards</SectionLabel>
          <Carousel label="Leaderboards">
            {o.boards.map((b) => (
              <BoardCard key={b.id} title={SHORT_TITLE[b.id]} href={`/boards/${b.id}`} rows={b.rows.slice(0, 5)} unit={b.unit} meId={me.id} />
            ))}
          </Carousel>
        </section>

        <section className="flex flex-col gap-[14px]">
          <SectionLabel>Your rounds</SectionLabel>
          {o.rounds.length === 0 ? (
            <p className="text-[15px] text-muted">No rounds yet. Add your first one and get on the boards.</p>
          ) : (
            <ul className="flex flex-col gap-[7px]">
              {o.rounds.slice(0, 3).map((r) => (
                <RoundRow key={r.id} title={r.title} sub={r.sub} score={r.score} href={`/post/${r.id}`} />
              ))}
            </ul>
          )}
          {o.rounds.length > 3 && (
            <Link href="/me" className="self-end text-[14px] font-medium text-teal underline underline-offset-2">
              See all your rounds &rarr;
            </Link>
          )}
        </section>
      </div>
    </AppScreen>
  );
}

export default function Home() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-cream" />}>
      <Dashboard />
    </Suspense>
  );
}
