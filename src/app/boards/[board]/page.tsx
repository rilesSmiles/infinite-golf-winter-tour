import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BoardSkeleton, LiveBoard } from "@/components/live-board";
import { BoardTabs, ButtonLink, Lead, Screen, ScreenHeader, Title } from "@/components/ui";
import { BOARDS, MAJORS, boardById } from "@/lib/tour";

export function generateStaticParams() {
  return BOARDS.map((b) => ({ board: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/boards/[board]">) {
  const board = boardById((await params).board);
  return { title: board ? `${board.title} | Winter Tour 2027` : "Winter Tour 2027" };
}

export default async function BoardPage({ params }: PageProps<"/boards/[board]">) {
  const board = boardById((await params).board);
  if (!board) notFound();
  // The next major is picked from fixed dates; the first one shows until it ends.
  const major = MAJORS[0];
  return (
    <Screen>
      <ScreenHeader />
      <BoardTabs active={board.id} />
      <Title>{board.title}</Title>
      <Lead small>{board.blurb}</Lead>
      {board.id === "tour" && (
        <p className="flex items-center gap-2.5 rounded-[16px] border border-rust bg-cream p-3 text-[13px] font-medium">
          <span className="text-[11px] tracking-[0.88px] text-rust uppercase">Next major</span>
          <span>
            {major.name} · Jan 25 to 31
          </span>
        </p>
      )}
      <Suspense fallback={<BoardSkeleton rows={7} />}>
        <LiveBoard board={board.id} />
      </Suspense>
      {board.unit === "rounds" && <p className="text-[11px] text-muted">Numbers show rounds posted, not scores.</p>}
      <ButtonLink href="/post">Post a round</ButtonLink>
    </Screen>
  );
}
