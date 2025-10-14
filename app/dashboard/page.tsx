import { createClient } from "@/lib/supabase/server";
import { getUserRole } from "@/lib/userData";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  const profile = await getUserRole(supabase, user.id);

  if (profile === "admin") {
    redirect("/admin/dashboard");
  } else {
    redirect("/user/dashboard");
  }
}
