import { redirect } from "next/navigation";

/** Sign-up lives as a tab on /login — keep /signup as a friendly alias. */
export default function SignUpPage() {
  redirect("/login?tab=signup");
}
