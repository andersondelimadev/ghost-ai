import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

export default function SignUpPage() {
  // <SignUp /> reads the URL, which needs a Suspense boundary under Cache Components.
  return (
    <Suspense>
      <SignUp />
    </Suspense>
  );
}
