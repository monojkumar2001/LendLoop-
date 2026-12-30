import { SignIn } from "@clerk/nextjs";
import AuthShell from "@/components/AuthShell";

export default function SignInPage() {
  return (
    <AuthShell
      heading="Welcome back"
      subheading="Sign in to borrow tools from neighbors, manage your listings and answer incoming requests."
    >
      <SignIn />
    </AuthShell>
  );
}
