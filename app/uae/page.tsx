import { redirect } from "next/navigation";

// Legacy route kept for compatibility; the page is now Global.
export default function LegacyPage() {
  redirect("/global");
}
