import { Suspense } from "react";
import { HeadingGap, TourScreen, TourTitle } from "@/components/tour";
import { LoginForm } from "./login-form";

export const metadata = { title: "Log in | Winter Tour 2027" };

async function Form({ searchParams }: { searchParams: PageProps<"/login">["searchParams"] }) {
  const { next } = await searchParams;
  return <LoginForm next={typeof next === "string" ? next : "/post"} />;
}

/** Login Page (Figma 10:1468). */
export default function Login({ searchParams }: PageProps<"/login">) {
  return (
    <TourScreen backdrop="login">
      <HeadingGap />
      <TourTitle className="leading-[1.15]">Welcome back!</TourTitle>
      <Suspense fallback={<LoginForm next="/post" />}>
        <Form searchParams={searchParams} />
      </Suspense>
    </TourScreen>
  );
}
