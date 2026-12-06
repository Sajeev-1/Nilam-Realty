"use client";

import {
  Building2,
  LayoutDashboard,
  MailQuestion,
  PlusCircle,
  Settings,
  Users,
} from "lucide-react";
import { SidebarNav, type SidebarNavItem } from "@/components/layout/SidebarNav";

const items: SidebarNavItem[] = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
  { label: "Properties", href: "/admin/properties", icon: Building2, exact: true },
  { label: "Add Listing", href: "/admin/properties/new", icon: PlusCircle },
  { label: "Owners", href: "/admin/owners", icon: Users },
  { label: "Inquiries", href: "/admin/inquiries", icon: MailQuestion },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminSidebar({ name }: { name: string }) {
  return (
    <SidebarNav
      areaLabel="Admin Console"
      items={items}
      identity={{
        name,
        role: "Listings Administrator",
        badge: "Nilam Realty Staff",
      }}
    />
  );
}
