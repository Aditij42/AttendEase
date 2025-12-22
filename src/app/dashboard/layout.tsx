"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"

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
import { UserNav } from "@/components/user-nav"
import { teachers, students } from "@/lib/data"
import { LayoutDashboard, Users, User } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const pathname = usePathname()
  
  // This logic is now more robust. It assumes if not a student path, it's a teacher.
  // This is safe since we removed the student dashboard.
  const isTeacher = !pathname.startsWith("/dashboard/student")
  const role = isTeacher ? "teacher" : "student"
  
  const user = isTeacher ? teachers[0] : students[0]

  const teacherNav = [
    { name: "Dashboard", href: "/dashboard/teacher", icon: LayoutDashboard },
    { name: "Students", href: "/dashboard/teacher/students", icon: Users },
    { name: "Profile", href: "/dashboard/profile", icon: User },
  ]

  const studentNav = [
    // Student nav is kept for logic but is currently unused
    { name: "Dashboard", href: "/dashboard/student", icon: LayoutDashboard },
    { name: "Profile", href: "/dashboard/profile", icon: User },
  ]

  const navItems = isTeacher ? teacherNav : studentNav;

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <Logo />
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            {navItems.map((item) => (
              <SidebarMenuItem key={item.name}>
                <SidebarMenuButton
                  asChild
                  isActive={pathname === item.href}
                  tooltip={{ children: item.name }}
                >
                  <Link href={item.href}>
                    <item.icon />
                    <span>{item.name}</span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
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
