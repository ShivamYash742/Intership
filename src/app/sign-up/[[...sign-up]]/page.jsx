import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-sky-50 dark:bg-slate-900 py-16">
      <SignUp appearance={{ elements: { formButtonPrimary: "bg-blue-600 hover:bg-blue-700" } }} afterSignUpUrl="/auth/callback" afterSignInUrl="/auth/callback" />
    </div>
  );
}
