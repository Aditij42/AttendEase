
"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import dynamic from "next/dynamic"

import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar"
import Logo from "@/components/logo"
import { teachers } from "@/lib/data"
import type { Teacher } from "@/lib/types"
import { LayoutDashboard, User, Users } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

const ThemeToggle = dynamic(() => import('@/components/theme-toggle').then(mod => mod.ThemeToggle), {
  ssr: false,
  loading: () => <Skeleton className="h-8 w-8 rounded-full" />,
});

const UserNav = dynamic(() => import('@/components/user-nav').then(mod => mod.UserNav), {
  ssr: false,
  loading: () => <Skeleton className="h-8 w-8 rounded-full" />,
});

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  const role = "teacher"

  const [user, setUser] = React.useState<Teacher | null>(null);
  const [loading, setLoading] = React.useState(true);


  React.useEffect(() => {
    try {
      const savedUser = localStorage.getItem('currentUser');
      if (savedUser) {
        const parsedUser = JSON.parse(savedUser);
        if (parsedUser && parsedUser.id.startsWith('t')) { // Simple check for teacher
          setUser(parsedUser);
        } else {
           setUser(teachers[0]);
        }
      } else {
         setUser(teachers[0]);
      }
    } catch (error) {
       console.error("Failed to parse user from localStorage", error)
       setUser(teachers[0]);
    } finally {
      setLoading(false);
    }
  }, []);

  const navItems = [
    { name: "Dashboard", href: "/dashboard/teacher", icon: LayoutDashboard },
    { name: "Students", href: "/dashboard/teacher/students", icon: Users },
    { name: "Profile", href: "/dashboard/teacher/profile", icon: User },
  ]

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <p>Loading...</p>
      </div>
    )
  }
  
  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => {
              const isActive = pathname.startsWith(item.href) && (item.href === '/dashboard/teacher' ? pathname.length === item.href.length : true);

              return (
                <SidebarMenuItem key={item.name}>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive}
                    tooltip={{ children: item.name }}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span>{item.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )
            })}
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter className="flex items-center justify-center group-data-[collapsible=icon]:hidden">
          <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} AttendEase</p>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center gap-4 border-b bg-card px-4 lg:h-[60px] lg:px-6 sticky top-0 z-30">
          <SidebarTrigger className="md:hidden" />
          <div className="w-full flex-1">
            {/* Can add breadcrumbs or search here */}
          </div>
          <ThemeToggle />
          <UserNav role={role} name={user.name} email={user.email} gender={user.gender} />
        </header>
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  )
}
