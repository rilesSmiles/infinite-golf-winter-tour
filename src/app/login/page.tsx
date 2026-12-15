import { Lead, Screen, ScreenHeader, Title } from "@/components/ui";
import { LoginForm } from "./login-form";

export const metadata = { title: "Log in | Winter Tour 2027" };

export default function Login() {
  return (
    <Screen>
      <ScreenHeader />
      <Title>Welcome back</Title>
      <Lead small>Log in to post a round or change one you already posted.</Lead>
      <LoginForm />
    </Screen>
  );
}
