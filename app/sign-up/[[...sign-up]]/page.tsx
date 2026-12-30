import { SignUp } from "@clerk/nextjs";
import AuthShell from "@/components/AuthShell";

export default function SignUpPage() {
  return (
    <AuthShell
      heading="Join your neighborhood"
      subheading="Create an account to borrow what you need and lend what you don't — reminders are handled automatically."
    >
      <SignUp />
    </AuthShell>
  );
}
