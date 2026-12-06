"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { LayoutDashboard, LogIn, LogOut, Menu, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { NAV_LINKS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { useSessionProfile } from "@/lib/auth/client";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { Logo } from "@/components/layout/Logo";
import { MobileMenu } from "@/components/layout/MobileMenu";

export function AppHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const { session } = useSessionProfile();

  const handleLogout = async () => {
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();
    if (error) {
      toast.error("Sign out failed. Please try again.");
      return;
    }
    toast.success("Signed out.");
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Logo size="sm" />

        <nav aria-label="Main navigation" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-navy-50 text-navy-800"
                        : "text-slate-600 hover:bg-slate-50 hover:text-navy-800"
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <WhatsAppButton size="sm" label="WhatsApp" />
          {session ? (
            <>
              <Button
                href={session.role === "admin" ? "/admin" : "/owner"}
                variant="outline"
                size="sm"
              >
                <LayoutDashboard aria-hidden />
                {session.role === "admin" ? "Admin Dashboard" : "Owner Dashboard"}
              </Button>
              <Button onClick={handleLogout} variant="ghost" size="sm">
                <LogOut aria-hidden />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                <LogIn aria-hidden />
                Sign In
              </Button>
              <Button
                href="/login?redirect=/owner/properties/new"
                variant="gold"
                size="sm"
              >
                <PlusCircle aria-hidden />
                List Property
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Open menu"
          className="flex size-11 cursor-pointer items-center justify-center rounded-xl text-navy-800 transition-colors hover:bg-navy-50 lg:hidden"
        >
          <Menu className="size-6" />
        </button>
      </div>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </header>
  );
}
