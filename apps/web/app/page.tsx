/**
 * Landing page — redirects to /dashboard.
 * Part A keeps this trivial; Parts B/C may add a marketing landing.
 */
import { redirect } from "next/navigation";

export default function LandingPage(): never {
  redirect("/dashboard");
}
