import { connection } from "next/server";
import { Suspense } from "react";
import { Screen, ScreenHeader } from "@/components/ui";
import { currentMonth, todayInRegina } from "@/lib/data";
import { COURSE_OF_THE_MONTH } from "@/lib/tour";
import { RoundForm } from "./round-form";

export const metadata = { title: "Post a round | Winter Tour 2027" };

async function Form() {
  await connection();
  const now = new Date();
  const today = todayInRegina(now);
  const yesterday = todayInRegina(new Date(now.getTime() - 864e5));
  const featured = COURSE_OF_THE_MONTH[currentMonth(now)];
  // Course of the month first; the full GSPro course list is added with the database.
  const courses = [featured, "Another course"].filter(Boolean);
  return <RoundForm courses={courses} today={today} yesterday={yesterday} />;
}

export default function Post() {
  return (
    <Screen>
      <ScreenHeader />
      <Suspense fallback={<div className="flex-1" />}>
        <Form />
      </Suspense>
    </Screen>
  );
}
