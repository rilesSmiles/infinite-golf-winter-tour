import Link from "next/link";
import { Button, Field, Lead, Screen, ScreenHeader, Title } from "@/components/ui";

export const metadata = { title: "Log in | Winter Tour 2027" };

export default function Login() {
  return (
    <Screen>
      <ScreenHeader />
      <Title>Welcome back</Title>
      <Lead small>Log in to post a round or change one you already posted.</Lead>
      {/* Wired to Supabase Auth once the database is connected. */}
      <form className="flex flex-1 flex-col gap-4">
        <Field label="Email" type="email" name="email" autoComplete="email" />
        <Field label="Password" type="password" name="password" autoComplete="current-password" />
        <Link href="/reset" className="text-[13px] text-rust underline">
          Forgot your password?
        </Link>
        <div className="flex-1" />
        <Button type="submit" disabled>
          Log in
        </Button>
        <Link href="/join" className="py-1.5 text-center text-[15px] font-medium text-rust underline">
          New here? Create a profile
        </Link>
      </form>
    </Screen>
  );
}
