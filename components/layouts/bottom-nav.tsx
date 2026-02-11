"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Home, Dumbbell, History, Brain, User, UtensilsCrossed } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

interface BottomNavLayoutProps {
  children: React.ReactNode;
}

export default function BottomNavLayout({ children }: BottomNavLayoutProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (status === "loading") return;
    if (!session) {
      router.push("/login");
    }
  }, [session, status, router]);

  if (status === "loading") {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-400">Loading your workout data...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <>{children}</>;
  }

  const navItems = [
    {
      href: "/dashboard",
      label: "Dashboard",
      icon: Home,
    },
    {
      href: "/workout",
      label: "Workout",
      icon: Dumbbell,
    },
    {
      href: "/history",
      label: "History",
      icon: History,
    },
    {
      href: "/calories",
      label: "Calories",
      icon: UtensilsCrossed,
    },
    {
      href: "/coach",
      label: "Coach",
      icon: Brain,
    },
    {
      href: "/profile",
      label: "Profile",
      icon: User,
    },
  ];

  // Hide bottom nav for login page
  if (pathname === "/login" || pathname === "/") return <>{children}</>;

  return (
    <div className="min-h-screen bg-black pb-16">
      <main className="min-h-screen">
        {children}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 bg-[#111111] border-t border-gray-800">
        <div className="flex justify-around items-center py-2">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex flex-col items-center px-3 py-2 rounded-lg transition-colors
                  ${isActive 
                    ? 'text-blue-400' 
                    : 'text-gray-400 hover:text-white'
                  }
                `}
              >
                <item.icon size={20} />
                <span className="text-xs mt-1">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}