import Link from "next/link";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AppScreen, BoardRows, PageTitle, RankNumber, SectionLabel, standingDetail } from "@/components/app";
import { getStandings } from "@/lib/data";
import { isMember } from "@/lib/player-data";
import { viewerMemberStatus } from "@/lib/session";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { BOARDS, MAJORS, TOUR, boardById, dateShort, type BoardId } from "@/lib/tour";

const PAGE_SIZE = 10;

export function generateStaticParams() {
  return BOARDS.map((b) => ({ board: b.id }));
}

export async function generateMetadata({ params }: PageProps<"/boards/[board]">) {
  const board = boardById((await params).board);
  return { title: board ? `${board.title} | Winter Tour 2027` : "Winter Tour 2027" };
}

/** Tabs across the top: one board at a time instead of one endless list. */
function BoardTabs({ active, member }: { active: BoardId; member: boolean }) {
  return (
    <nav aria-label="Leaderboards" className="-mx-[26px] overflow-x-auto px-[26px] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <ul className="flex w-max gap-2">
        {BOARDS.filter((b) => member || b.id !== "members-cup").map((b) => {
          const on = b.id === active;
          return (
            <li key={b.id}>
              <Link
                href={`/boards/${b.id}`}
                aria-current={on ? "page" : undefined}
                className={`flex h-[40px] items-center rounded-full border px-4 font-heading text-[17px] whitespace-nowrap ${
                  on ? "border-fairway bg-fairway text-cream" : "border-line bg-line/25 text-fairway"
                }`}
              >
                {b.tab}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

async function myId(): Promise<string | undefined> {
  if (!supabaseConfigured) return undefined;
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims?.sub;
}

async function Board({ boardId, searchParams }: { boardId: BoardId; searchParams: PageProps<"/boards/[board]">["searchParams"] }) {
  await connection();
  const board = boardById(boardId)!;
  if (boardId === "members-cup" && !isMember(await viewerMemberStatus())) return null;
  const [rows, me, sp] = await Promise.all([getStandings(boardId), myId(), searchParams]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const requested = Number(typeof sp.page === "string" ? sp.page : 1);
  const page = Number.isInteger(requested) ? Math.min(Math.max(requested, 1), pages) : 1;
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const mine = me ? rows.find((r) => r.player.id === me) : undefined;
  const myPage = mine ? Math.ceil(mine.rank / PAGE_SIZE) : null;
  const href = (p: number) => (p === 1 ? `/boards/${boardId}` : `/boards/${boardId}?page=${p}`);

  return (
    <>
      {mine && (
        <div className="flex items-start justify-between rounded-[12px] border border-teal bg-teal/44 p-3">
          <p className="font-medium uppercase">
            <span className="block text-[18px] leading-[1.15] text-fairway/88">Your spot</span>
            <span className="block text-[14px] leading-[1.15] text-fairway/65">{standingDetail(mine, board.unit)}</span>
            {myPage !== page && (
              <Link href={href(myPage!)} className="mt-2 block text-[14px] text-orange normal-case underline underline-offset-2">
                Jump to my spot &rarr;
              </Link>
            )}
          </p>
          <RankNumber rank={mine.rank} size={35} />
        </div>
      )}

      <section aria-label={`${board.title}, page ${page} of ${pages}`} className="rounded-[15px] border border-line bg-line/25 px-2 pt-2 pb-2">
        <BoardRows rows={shown} unit={board.unit} meId={me} empty="No rounds on this board yet. Post the first one!" />
      </section>

      {pages > 1 && (
        <nav aria-label="Pages" className="flex items-center justify-between">
          {page > 1 ? (
            <Link href={href(page - 1)} className="font-heading text-[18px] text-fairway">
              &larr; Prev
            </Link>
          ) : (
            <span className="font-heading text-[18px] text-fairway/30">&larr; Prev</span>
          )}
          <span className="flex items-center gap-[9px] rounded-full bg-fairway/10 px-3 py-[7px]">
            {Array.from({ length: pages }, (_, i) => (
              <Link
                key={i}
                href={href(i + 1)}
                aria-label={`Page ${i + 1}`}
                aria-current={i + 1 === page ? "page" : undefined}
                className={`size-[8px] rounded-full ${i + 1 === page ? "bg-fairway" : "bg-fairway/30"}`}
              />
            ))}
          </span>
          {page < pages ? (
            <Link href={href(page + 1)} className="font-heading text-[18px] text-fairway">
              Next &rarr;
            </Link>
          ) : (
            <span className="font-heading text-[18px] text-fairway/30">Next &rarr;</span>
          )}
        </nav>
      )}
      {board.unit === "rounds" && <p className="text-[13px] text-muted">The number on the right is the place. Up to {TOUR.ironManDailyCap} rounds a day count.</p>}
    </>
  );
}

/** All leaderboards, one tab per board, 10 players per page. */
/** Tabs, checked against membership: non-members never see the Members' Cup. */
async function MemberAwareTabs({ boardId }: { boardId: BoardId }) {
  await connection();
  const member = isMember(await viewerMemberStatus());
  if (boardId === "members-cup" && !member) redirect("/boards/tour");
  return <BoardTabs active={boardId} member={member} />;
}

export default async function BoardPage({ params, searchParams }: PageProps<"/boards/[board]">) {
  const board = boardById((await params).board);
  if (!board) notFound();
  const major = MAJORS[0];
  return (
    <AppScreen active="boards">
      <div className="mt-9 flex flex-col gap-5">
        <PageTitle>Leaderboards</PageTitle>
        <Suspense fallback={<div className="h-[40px]" />}>
          <MemberAwareTabs boardId={board.id} />
        </Suspense>
        <div className="flex flex-col gap-2">
          <SectionLabel color="orange">{board.title}</SectionLabel>
          <p className="text-[15px] leading-[1.45] text-muted">{board.blurb}</p>
          {board.id === "tour" && (
            <p className="text-[14px] font-medium text-fairway">
              Next major: {major.name}, {dateShort(major.start)} to {dateShort(major.end)}
            </p>
          )}
        </div>
        <Suspense fallback={<div className="h-[300px] animate-pulse rounded-[15px] bg-line/40" />}>
          <Board boardId={board.id} searchParams={searchParams} />
        </Suspense>
      </div>
    </AppScreen>
  );
}
