import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignInPage() {
  // <SignIn /> reads the URL, which needs a Suspense boundary under Cache Components.
  return (
    <Suspense>
      <SignIn />
    </Suspense>
  );
}
