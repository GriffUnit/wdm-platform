import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireRole } from "@/lib/auth";
export const dynamic="force-dynamic";export const metadata:Metadata={title:{default:"Admin",template:"%s | WDM Admin"},robots:{index:false,follow:false}};
export default async function AdminLayout({children}:{children:React.ReactNode}){const user=await requireRole(["admin","editor","author"]);return <AdminShell user={user}>{children}</AdminShell>;}
