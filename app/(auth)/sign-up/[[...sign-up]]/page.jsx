import { SignUp } from "@clerk/nextjs";
import { grokClerkAppearance } from "../../../../lib/clerk-appearance";

export default function SignUpPage() {
  return (
    <div className="flex w-full items-center justify-center">
      <SignUp appearance={grokClerkAppearance} />
    </div>
  );
}
