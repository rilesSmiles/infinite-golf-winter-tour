// Data access. Reads the public boards from Supabase; falls back to sample data
// when Supabase isn't configured (local previews).
import { createClient as createSb } from "@supabase/supabase-js";
import { SAMPLE_PLAYERS, SAMPLE_ROUNDS } from "./sample-data";
import { COURSE_OF_THE_MONTH, rankBoard, type BoardId, type Player, type Round, type Standing } from "./tour";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
export const usingSampleData = !url || !key;

// Before the tour starts, preview January so the boards aren't empty.
export function currentMonth(now = new Date()): string {
  const local = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Regina", year: "numeric", month: "2-digit" }).format(now);
  return local < "2027-01" ? "2027-01" : local.slice(0, 7);
}

export function todayInRegina(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Regina" }).format(now);
}

type BoardRoundRow = {
  id: string;
  player_id: string;
  display_name: string;
  member: boolean;
  course: string;
  score: number;
  holes: 9 | 18;
  played_on: string;
  start_hour: number;
  posted_at: string;
};

type Loaded = { rounds: Round[]; players: Player[]; courseOfMonth: Record<string, string> };

const publicClient = () => createSb(url!, key!, { auth: { persistSession: false } });

/** Course list, course of the month first. Falls back to the placeholders in tour.ts. */
export async function getCourses(month = currentMonth()): Promise<{ courses: { id: number; name: string }[]; courseOfMonth: Record<string, string> }> {
  if (usingSampleData) {
    const names = Object.values(COURSE_OF_THE_MONTH);
    return { courses: names.map((name, i) => ({ id: i + 1, name })), courseOfMonth: COURSE_OF_THE_MONTH };
  }
  const { data, error } = await publicClient().from("courses").select("id, name, course_of_month").eq("active", true).order("name");
  if (error) throw new Error(`Couldn't load courses: ${error.message}`);
  const courseOfMonth: Record<string, string> = {};
  for (const c of data ?? []) if (c.course_of_month) courseOfMonth[c.course_of_month] = c.name;
  const featured = courseOfMonth[month];
  const courses = (data ?? [])
    .map((c) => ({ id: c.id as number, name: c.name as string }))
    .sort((a, b) => Number(b.name === featured) - Number(a.name === featured));
  return { courses, courseOfMonth };
}

async function loadPosted(): Promise<Loaded> {
  if (usingSampleData) return { rounds: SAMPLE_ROUNDS, players: SAMPLE_PLAYERS, courseOfMonth: COURSE_OF_THE_MONTH };
  const [{ data, error }, { courseOfMonth }] = await Promise.all([publicClient().rpc("board_rounds"), getCourses()]);
  if (error) throw new Error(`Couldn't load the boards: ${error.message}`);
  const rows = (data ?? []) as BoardRoundRow[];
  const players = new Map<string, Player>();
  for (const r of rows) {
    players.set(r.player_id, { id: r.player_id, displayName: r.display_name, memberStatus: r.member ? "confirmed" : "none" });
  }
  const rounds: Round[] = rows.map((r) => ({
    id: r.id,
    playerId: r.player_id,
    course: r.course,
    score: r.score,
    holes: r.holes,
    playedOn: r.played_on,
    startHour: r.start_hour,
    postedAt: r.posted_at,
    status: "posted",
  }));
  return { rounds, players: [...players.values()], courseOfMonth };
}

export async function getStandings(board: BoardId, month = currentMonth()): Promise<Standing[]> {
  const { rounds, players, courseOfMonth } = await loadPosted();
  return rankBoard(board, rounds, players, month, courseOfMonth);
}

export async function getAllStandings(boards: BoardId[], month = currentMonth()): Promise<Standing[][]> {
  const { rounds, players, courseOfMonth } = await loadPosted();
  return boards.map((b) => rankBoard(b, rounds, players, month, courseOfMonth));
}
