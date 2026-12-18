import { SignIn } from "@clerk/nextjs";
import { grokClerkAppearance } from "../../../../lib/clerk-appearance";

export default function SignInPage() {
  return (
    <div className="flex w-full items-center justify-center">
      <SignIn appearance={grokClerkAppearance} />
    </div>
  );
}
