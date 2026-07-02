import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useClerk, useUser } from "@clerk/react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Home, MessageSquare, LayoutDashboard, Settings, LogOut, CheckSquare, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-[100dvh] w-full bg-background text-foreground overflow-hidden">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center gap-4 px-4 border-b border-border bg-card md:hidden shrink-0">
            <SidebarTrigger />
            <div className="font-semibold text-sm">Companion</div>
          </header>
          <main className="flex-1 overflow-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}

function AppSidebar() {
  const [location] = useLocation();
  const { signOut } = useClerk();
  const { user } = useUser();
  const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

  const ADMIN_EMAILS = ["ashishmundhada2002@gmail.com"];
  const isAdmin = ADMIN_EMAILS.includes(user?.primaryEmailAddress?.emailAddress ?? "");

  const menuItems = [
    { title: "Dashboard", icon: LayoutDashboard, path: "/dashboard", testId: "link-nav-dashboard" },
    { title: "Companion Chat", icon: MessageSquare, path: "/chat", testId: "link-nav-chat" },
    { title: "Profile Setup", icon: Settings, path: "/profile", testId: "link-nav-profile" },
    ...(isAdmin ? [{ title: "Admin View", icon: ShieldAlert, path: "/admin", testId: "link-nav-admin" }] : []),
  ];

  return (
    <Sidebar variant="inset" className="border-r border-border bg-card">
      <SidebarHeader className="flex flex-row items-center gap-2 p-4 h-14 shrink-0">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
          <CheckSquare className="h-5 w-5" />
        </div>
        <span className="font-semibold text-lg tracking-tight">Onboard</span>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.path}>
                  <SidebarMenuButton
                    asChild
                    isActive={location === item.path}
                    tooltip={item.title}
                  >
                    <Link href={item.path} data-testid={item.testId}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-border mt-auto">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-9 w-9 border border-border">
            <AvatarImage src={user?.imageUrl} />
            <AvatarFallback className="bg-secondary text-secondary-foreground">
              {user?.firstName?.charAt(0) || "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col overflow-hidden">
            <span className="text-sm font-medium truncate" data-testid="text-nav-username">
              {user?.fullName || "User"}
            </span>
            <span className="text-xs text-muted-foreground truncate">
              {user?.primaryEmailAddress?.emailAddress}
            </span>
          </div>
        </div>
        <Button
          variant="outline"
          className="w-full justify-start gap-2 h-9 text-muted-foreground hover:text-foreground"
          onClick={() => signOut({ redirectUrl: basePath || "/" })}
          data-testid="button-logout"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}
