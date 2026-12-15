// Test data matching the names in the Figma flow. Used until Supabase is connected,
// and for founder testing. Never shown once the database is live.
import type { Player, Round } from "./tour";

export const SAMPLE_PLAYERS: Player[] = [
  { id: "p1", displayName: "Jordan K.", memberStatus: "pending" },
  { id: "p2", displayName: "@birdie.szn", memberStatus: "confirmed" },
  { id: "p3", displayName: "Priya S.", memberStatus: "none" },
  { id: "p4", displayName: "Marcus T.", memberStatus: "confirmed" },
  { id: "p5", displayName: "@yqr.swings", memberStatus: "none" },
  { id: "p6", displayName: "Dana L.", memberStatus: "confirmed" },
  { id: "p7", displayName: "Ollie R.", memberStatus: "none" },
  { id: "p8", displayName: "Sam W.", memberStatus: "confirmed" },
  { id: "p9", displayName: "Chris P.", memberStatus: "confirmed" },
  { id: "p10", displayName: "Ava M.", memberStatus: "confirmed" },
  { id: "p11", displayName: "@tee.time.tina", memberStatus: "confirmed" },
];

const JAN = "January course of the month";

// [player, score, holes, day of January, start hour]
const raw: [string, number, 9 | 18, number, number][] = [
  ["p1", 67, 18, 17, 0], ["p1", 71, 18, 23, 0], ["p1", 74, 18, 19, 14], ["p1", 36, 9, 20, 7],
  ["p2", 68, 18, 17, 21], ["p2", 70, 18, 18, 2], ["p2", 72, 18, 21, 19],
  ["p3", 69, 18, 18, 10], ["p3", 71, 18, 22, 3],
  ["p4", 70, 18, 19, 18], ["p4", 73, 18, 20, 1], ["p4", 75, 18, 24, 12],
  ["p5", 70, 18, 20, 11], ["p5", 74, 18, 21, 4],
  ["p6", 71, 18, 18, 15], ["p6", 75, 18, 23, 5],
  ["p7", 72, 18, 19, 9], ["p7", 77, 18, 21, 2], ["p7", 38, 9, 22, 6],
  ["p8", 72, 18, 21, 16],
  ["p9", 73, 18, 22, 13], ["p9", 74, 18, 23, 20],
  ["p10", 74, 18, 23, 8], ["p10", 75, 18, 24, 17],
  ["p11", 73, 18, 24, 10],
];

export const SAMPLE_ROUNDS: Round[] = raw.map(([playerId, score, holes, day, startHour], i) => {
  const playedOn = `2027-01-${String(day).padStart(2, "0")}`;
  return {
    id: `r${i + 1}`,
    playerId,
    course: JAN,
    score,
    holes,
    playedOn,
    startHour,
    postedAt: `${playedOn}T${String(Math.min(startHour + 4, 23)).padStart(2, "0")}:${String(i).padStart(2, "0")}:00-06:00`,
    status: "posted",
  };
});
