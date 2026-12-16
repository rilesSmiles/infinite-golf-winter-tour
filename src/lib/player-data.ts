import { getAllStandings, getCourses, currentMonth } from "@/lib/data";
import type { Me } from "@/lib/session";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { SAMPLE_ROUNDS } from "@/lib/sample-data";
import { BOARDS, boardById, boardsForRound, dateWithDay, type BoardId, type Round, type Standing } from "@/lib/tour";

export type MyRound = {
  id: string;
  title: string; // "Sat, Jan 23 · January course"
  sub: string; // "Tour · Iron Man" or "Waiting on a staff check"
  score: number;
  status: Round["status"];
};

export type PlayerOverview = {
  rounds: MyRound[];
  roundsSubmitted: number;
  lowest18: number | null;
  /** Every board with its standings and this player's place on it. */
  boards: { id: BoardId; title: string; tab: string; unit: "score" | "rounds"; rows: Standing[]; myRank: number | null }[];
  month: string;
};

const STATUS_NOTE: Record<Round["status"], string> = {
  posted: "",
  in_review: "Waiting on a staff check",
  rejected: "Not posted. Tap to see why",
  hidden: "Hidden by staff",
};

/** Only confirmed members see the Members' Cup. */
export const isMember = (status: Me["memberStatus"]) => status === "confirmed";

export async function getPlayerOverview(me: Me): Promise<PlayerOverview> {
  const month = currentMonth();
  const ids = BOARDS.map((b) => b.id);
  const [standings, { courseOfMonth }] = await Promise.all([getAllStandings(ids), getCourses(month)]);

  let mine: Round[] = [];
  if (!supabaseConfigured) {
    mine = SAMPLE_ROUNDS.filter((r) => r.playerId === me.id);
  } else {
    const supabase = await createClient();
    const { data } = await supabase
      .from("rounds")
      .select("id, score, holes, played_on, start_hour, status, posted_at, courses(name)")
      .eq("player_id", me.id)
      .order("played_on", { ascending: false })
      .order("posted_at", { ascending: false });
    mine = (data ?? []).map((r) => ({
      id: r.id,
      playerId: me.id,
      course: (r.courses as unknown as { name: string } | null)?.name ?? "",
      score: r.score,
      holes: r.holes as 9 | 18,
      playedOn: r.played_on,
      startHour: r.start_hour,
      postedAt: r.posted_at,
      status: r.status,
    }));
  }

  const player = { id: me.id, displayName: me.displayName, memberStatus: me.memberStatus };
  const rounds: MyRound[] = mine.map((r) => ({
    id: r.id,
    title: `${dateWithDay(r.playedOn)} · ${r.course}`,
    sub:
      r.status === "posted"
        ? boardsForRound(r, player, courseOfMonth)
            .map((b) => boardById(b)!.tab)
            .join(" · ") + (r.holes === 9 ? " · 9 holes" : "")
        : STATUS_NOTE[r.status],
    score: r.score,
    status: r.status,
  }));

  const posted18 = mine.filter((r) => r.status === "posted" && r.holes === 18);
  return {
    rounds,
    roundsSubmitted: mine.length,
    lowest18: posted18.length ? Math.min(...posted18.map((r) => r.score)) : null,
    boards: BOARDS.map((b, i) => ({
      id: b.id,
      title: b.title,
      tab: b.tab,
      unit: b.unit,
      rows: standings[i],
      myRank: standings[i].find((s) => s.player.id === me.id)?.rank ?? null,
    })).filter((b) => b.id !== "members-cup" || isMember(me.memberStatus)),
    month,
  };
}
