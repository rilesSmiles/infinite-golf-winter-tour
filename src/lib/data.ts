// Data access. Reads from Supabase once it's connected; until then it serves the
// sample data so every screen can be reviewed.
import { SAMPLE_PLAYERS, SAMPLE_ROUNDS } from "./sample-data";
import { rankBoard, type BoardId, type Standing } from "./tour";

export const usingSampleData = !process.env.NEXT_PUBLIC_SUPABASE_URL;

// Before the tour starts, preview January so the boards aren't empty.
export function currentMonth(now = new Date()): string {
  const local = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Regina", year: "numeric", month: "2-digit" }).format(now);
  return local < "2027-01" ? "2027-01" : local.slice(0, 7);
}

export function todayInRegina(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Regina" }).format(now);
}

export async function getStandings(board: BoardId, month = currentMonth()): Promise<Standing[]> {
  return rankBoard(board, SAMPLE_ROUNDS, SAMPLE_PLAYERS, month);
}
