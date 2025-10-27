import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (user) {
    const isAdmin = user.user_metadata?.role === "admin"
    redirect(isAdmin ? "/admin/dashboard" : "/user/dashboard")
  } else {
    redirect("/auth/login")
  }
}
