import { connection } from "next/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getCourses, todayInRegina } from "@/lib/data";
import { createClient, supabaseConfigured } from "@/lib/supabase/server";
import { RoundForm } from "./round-form";

export const metadata = { title: "Post a round | Winter Tour 2027" };

async function Form() {
  await connection();
  if (supabaseConfigured) {
    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims) redirect("/login?next=/post");
  }
  const now = new Date();
  const today = todayInRegina(now);
  const yesterday = todayInRegina(new Date(now.getTime() - 864e5));
  const { courses } = await getCourses();
  return <RoundForm courses={courses} today={today} yesterday={yesterday} />;
}

/** Post a round: photo, details, processing (Figma 10:1501, 10:1543, 10:1583). */
export default function Post() {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Form />
    </Suspense>
  );
}
