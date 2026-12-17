import { redirect } from "next/navigation";
import { getServerSession } from "@/lib/auth";

export default async function AdminRootPage() {
  const session = await getServerSession();
  if (session) {
    redirect("/dashboard");
  }
  redirect("/login");
}
