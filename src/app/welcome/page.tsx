import { connection } from "next/server";
import { Suspense } from "react";
import { requirePlayer } from "@/lib/session";
import { WelcomeScreen } from "./welcome-screen";

export const metadata = { title: "Welcome back | Winter Tour 2027" };

async function Hello() {
  await connection();
  const me = await requirePlayer("/welcome");
  const name = me.firstName || me.displayName;
  return (
    <WelcomeScreen
      title={
        <>
          Have a good round{name ? `, ${name}` : ""}?
          <br />
          <br />
          Let&rsquo;s see it.
        </>
      }
    />
  );
}

export default function Welcome() {
  return (
    <Suspense fallback={<div className="min-h-svh bg-teal" />}>
      <Hello />
    </Suspense>
  );
}
