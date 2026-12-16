// Winter Tour rules, as set out in the build plan. Boards are calculated from
// approved rounds, never stored, so a hidden round or a rule change updates every
// board at once.

export type BoardId = "tour" | "iron-man" | "night-owl" | "members-cup";

export type Player = {
  id: string;
  displayName: string; // "Jordan K." or "@birdie.szn"
  memberStatus: "none" | "pending" | "confirmed" | "declined";
};

export type RoundStatus = "posted" | "in_review" | "rejected" | "hidden";

export type Round = {
  id: string;
  playerId: string;
  course: string;
  score: number;
  holes: 9 | 18;
  playedOn: string; // YYYY-MM-DD, Saskatchewan time
  startHour: number; // 0 to 23, the booked start time
  postedAt: string; // ISO timestamp, breaks ties
  status: RoundStatus;
};

export type Major = {
  name: string;
  start: string;
  end: string;
  nightOnly?: boolean;
};

export const TOUR = {
  name: "Winter Tour 2027",
  start: "2027-01-16",
  end: "2027-04-30",
  timeZone: "America/Regina",
  ironManDailyCap: 2, // proposed: rounds per player per day that count on The Iron Man
};

export const MAJORS: Major[] = [
  { name: "Frost Delay Invitational", start: "2027-01-25", end: "2027-01-31" },
  { name: "Minus Thirty Open", start: "2027-02-15", end: "2027-02-21" },
  { name: "Night Owl Classic", start: "2027-03-15", end: "2027-03-21", nightOnly: true },
  { name: "Tour Championship", start: "2027-04-05", end: "2027-04-11" },
];

// Course of the month. Placeholders until Riles picks the courses; staff can
// change these in settings once the database is connected.
export const COURSE_OF_THE_MONTH: Record<string, string> = {
  "2027-01": "January course of the month",
  "2027-02": "February course of the month",
  "2027-03": "March course of the month",
  "2027-04": "Tour Championship course",
};

export const BOARDS: { id: BoardId; tab: string; title: string; blurb: string; unit: "score" | "rounds" }[] = [
  {
    id: "tour",
    tab: "Tour",
    title: "Tour standings",
    blurb: "Best 18-hole round on the course of the month. The course changes in January, February and March.",
    unit: "score",
  },
  {
    id: "iron-man",
    tab: "Iron Man",
    title: "The Iron Man",
    blurb: "Most rounds posted over the whole tour. Built to reward the regulars.",
    unit: "rounds",
  },
  {
    id: "night-owl",
    tab: "Night Owl",
    title: "The Night Owl",
    blurb: "Best round started between midnight and 6 AM.",
    unit: "score",
  },
  {
    id: "members-cup",
    tab: "Members' Cup",
    title: "The Members' Cup",
    blurb: "Members only, with its own prize. Rounds count once staff confirm the membership.",
    unit: "score",
  },
];

export const boardById = (id: string) => BOARDS.find((b) => b.id === id);

export const monthOf = (date: string) => date.slice(0, 7);

export const isNightOwl = (r: Round) => r.startHour >= 0 && r.startHour < 6;

export function nextMajor(today: string): Major | undefined {
  return MAJORS.find((m) => m.end >= today);
}

export type Standing = {
  rank: number;
  player: Player;
  value: number; // best score, or rounds posted
  member: boolean;
  /** The counting round (score boards) or the latest counted round (The Iron Man). */
  round: { playedOn: string; startHour: number; score: number };
};

// Which boards a single round counts on. Used on the "Round posted" screen.
export function boardsForRound(r: Round, player: Player, courseOfMonth: Record<string, string> = COURSE_OF_THE_MONTH): BoardId[] {
  const boards: BoardId[] = ["iron-man"];
  if (r.holes !== 18) return boards;
  const onCourseOfMonth = courseOfMonth[monthOf(r.playedOn)] === r.course;
  if (onCourseOfMonth) boards.unshift("tour");
  if (isNightOwl(r)) boards.push("night-owl");
  if (onCourseOfMonth && player.memberStatus === "confirmed") boards.push("members-cup");
  return boards;
}

/**
 * Ranks one board.
 * - Score boards: lowest 18-hole gross, best round per player; ties go to whoever posted first.
 * - The Iron Man: most rounds (9 or 18 holes), capped per player per day; ties go to whoever reached the count first.
 * `month` limits Tour standings and the Members' Cup to that month's course.
 */
export function rankBoard(
  board: BoardId,
  rounds: Round[],
  players: Player[],
  month: string,
  courseOfMonth: Record<string, string> = COURSE_OF_THE_MONTH,
): Standing[] {
  const byId = new Map(players.map((p) => [p.id, p]));
  const live = rounds.filter((r) => r.status === "posted" && byId.has(r.playerId));

  if (board === "iron-man") {
    const counts = new Map<string, { n: number; last: string; latest: Round; perDay: Map<string, number> }>();
    for (const r of [...live].sort((a, b) => a.postedAt.localeCompare(b.postedAt))) {
      const c = counts.get(r.playerId) ?? { n: 0, last: r.postedAt, latest: r, perDay: new Map() };
      const today = c.perDay.get(r.playedOn) ?? 0;
      if (today < TOUR.ironManDailyCap) {
        c.perDay.set(r.playedOn, today + 1);
        c.n += 1;
        c.last = r.postedAt;
        c.latest = r;
      }
      counts.set(r.playerId, c);
    }
    return withRanks(
      [...counts.entries()]
        .sort(([, a], [, b]) => b.n - a.n || a.last.localeCompare(b.last))
        .map(([id, c]) => ({ player: byId.get(id)!, value: c.n, round: c.latest })),
    );
  }

  const course = courseOfMonth[month];
  const eligible = live.filter((r) => {
    if (r.holes !== 18) return false;
    const p = byId.get(r.playerId)!;
    if (board === "night-owl") return isNightOwl(r);
    if (monthOf(r.playedOn) !== month || r.course !== course) return false;
    if (board === "members-cup") return p.memberStatus === "confirmed";
    return true;
  });

  const best = new Map<string, Round>();
  for (const r of eligible) {
    const cur = best.get(r.playerId);
    if (!cur || r.score < cur.score || (r.score === cur.score && r.postedAt < cur.postedAt)) best.set(r.playerId, r);
  }
  return withRanks(
    [...best.values()]
      .sort((a, b) => a.score - b.score || a.postedAt.localeCompare(b.postedAt))
      .map((r) => ({ player: byId.get(r.playerId)!, value: r.score, round: r })),
  );
}

function withRanks(rows: { player: Player; value: number; round: Round }[]): Standing[] {
  return rows.map((row, i) => ({
    rank: i + 1,
    player: row.player,
    value: row.value,
    member: row.player.memberStatus === "confirmed",
    round: { playedOn: row.round.playedOn, startHour: row.round.startHour, score: row.round.score },
  }));
}

/** 19 to "7 PM". */
export const hourShort = (h: number) => `${h % 12 === 0 ? 12 : h % 12} ${h < 12 ? "AM" : "PM"}`;

/** "2027-01-23" to "Jan 23". */
export const dateShort = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** "2027-01-23" to "Sat, Jan 23". */
export const dateWithDay = (iso: string) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });

/** "2027-01" to "January". */
export const monthName = (month: string) =>
  new Date(`${month}-15T12:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
