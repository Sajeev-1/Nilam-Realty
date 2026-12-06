"use client";

import {
  CircleHelp,
  LayoutDashboard,
  ListChecks,
  PlusCircle,
  UserRound,
} from "lucide-react";
import { SidebarNav, type SidebarNavItem } from "@/components/layout/SidebarNav";

const items: SidebarNavItem[] = [
  { label: "Dashboard", href: "/owner", icon: LayoutDashboard, exact: true },
  { label: "My Listings", href: "/owner/properties", icon: ListChecks, exact: true },
  { label: "Add Property", href: "/owner/properties/new", icon: PlusCircle },
  { label: "Profile", href: "/owner/profile", icon: UserRound },
  { label: "Help", href: "/contact", icon: CircleHelp },
];

type OwnerSidebarProps = {
  name: string;
  ownerType: string;
  verified: boolean;
};

export function OwnerSidebar({ name, ownerType, verified }: OwnerSidebarProps) {
  return (
    <SidebarNav
      areaLabel="Owner Portal"
      items={items}
      identity={{
        name,
        role: ownerType,
        badge: verified ? "Verified Owner" : undefined,
      }}
    />
  );
}
