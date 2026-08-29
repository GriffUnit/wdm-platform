import "server-only";

import { cache } from "react";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import type { UserRole } from "@/lib/types";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export interface CurrentUser {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  role: UserRole;
  authUser?: User;
}

const roleRank: Record<UserRole, number> = { member: 0, author: 1, editor: 2, admin: 3 };

function adminEmails() {
  return new Set(
    (process.env.ADMIN_EMAILS ?? "")
      .split(",")
      .map((email) => email.trim().toLowerCase())
      .filter(Boolean),
  );
}

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user?.email) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("display_name, avatar_url, role")
    .eq("id", data.user.id)
    .maybeSingle();
  const email = data.user.email.toLowerCase();
  const role: UserRole = adminEmails().has(email)
    ? "admin"
    : ((profile?.role as UserRole | undefined) ?? "member");

  return {
    id: data.user.id,
    email,
    name: profile?.display_name ?? data.user.user_metadata?.full_name ?? email.split("@")[0],
    avatarUrl: profile?.avatar_url ?? data.user.user_metadata?.avatar_url,
    role,
    authUser: data.user,
  };
});

export async function requireUser(returnTo = "/account") {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(returnTo)}`);
  return user;
}

export async function requireRole(allowed: UserRole[], returnTo = "/admin") {
  if (!isSupabaseConfigured() && process.env.NODE_ENV === "development") {
    return {
      id: "demo-admin",
      email: "admin@wdm.local",
      name: "WDM Administrator",
      role: "admin" as const,
    };
  }
  const user = await requireUser(returnTo);
  if (!allowed.includes(user.role)) redirect("/account?error=forbidden");
  return user;
}

export function hasMinimumRole(role: UserRole, minimum: UserRole) {
  return roleRank[role] >= roleRank[minimum];
}

export async function authorizeApi(minimum: UserRole = "editor") {
  if (!isSupabaseConfigured() && process.env.NODE_ENV === "development") {
    return { id: "demo-admin", email: "admin@wdm.local", name: "WDM Administrator", role: "admin" as const };
  }
  const user = await getCurrentUser();
  if (!user || !hasMinimumRole(user.role, minimum)) return null;
  return user;
}
