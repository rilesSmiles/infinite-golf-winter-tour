import { connection } from "next/server";
import { getStandings } from "@/lib/data";
import type { BoardId } from "@/lib/tour";
import { BoardRow } from "./ui";

/** A board's rows, read fresh on every request. */
export async function LiveBoard({ board, limit }: { board: BoardId; limit?: number }) {
  await connection();
  const rows = await getStandings(board);
  const shown = limit ? rows.slice(0, limit) : rows;
  if (shown.length === 0) {
    return <p className="py-6 text-center text-[13px] text-muted">No rounds yet. Post the first one.</p>;
  }
  return (
    <ol className="flex flex-col gap-2">
      {shown.map((row) => (
        <BoardRow key={row.player.id} row={row} />
      ))}
    </ol>
  );
}

export function BoardSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <ol className="flex flex-col gap-2" aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <li key={i} className="h-[46px] animate-pulse rounded-[14px] bg-paper" />
      ))}
    </ol>
  );
}
