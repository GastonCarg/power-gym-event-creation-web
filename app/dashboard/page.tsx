import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { getUserRole } from "../user/actions";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const profile = await getUserRole(user.id);

  if (profile === "admin") {
    redirect("/admin/dashboard");
  } else {
    redirect("/user/dashboard");
  }
}
