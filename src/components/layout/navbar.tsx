
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Shield, LogOut, User as UserIcon } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/icons/logo";
import { useUser, useAuth } from "@/firebase";
import { signOut } from "firebase/auth";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/plugins", label: "Plugins" },
  { href: "/docs", label: "Docs" },
  { href: "/support", label: "Support" },
];

export function Navbar() {
  const pathname = usePathname();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useUser();
  const { auth } = useAuth();

  const handleLogout = async () => {
    if (auth) {
      await signOut(auth);
    }
  };

  const renderLink = (link: typeof navLinks[0], isMobile = false) => {
    const isActive = pathname === link.href;
    return (
      <Link
        key={link.href}
        href={link.href}
        className={cn(
          "relative text-sm font-medium transition-colors hover:text-primary",
          isActive ? "text-primary" : "text-foreground/80",
          isMobile && "py-2 text-lg w-full text-center"
        )}
        onClick={() => isMobile && setMobileMenuOpen(false)}
      >
        {link.label}
        {isActive && !isMobile && (
          <span className="absolute -bottom-0.5 left-0 h-0.5 w-full bg-primary transition-all"></span>
        )}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 group">
          <Logo width={40} height={40} className="transition-transform group-hover:scale-110" />
          <span className="font-headline text-xl font-bold tracking-tighter">Better<span className="text-primary">Plugins</span></span>
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => renderLink(link))}
        </nav>

        <div className="flex items-center gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full border border-primary/20 p-0 overflow-hidden hover:border-primary/50 transition-all">
                  <Avatar className="h-full w-full">
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
                    <AvatarFallback className="bg-primary/10 text-primary font-bold">
                      {user.displayName?.charAt(0) || <UserIcon className="h-4 w-4" />}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 border-primary/20 bg-card/95 backdrop-blur-md">
                <DropdownMenuLabel className="font-headline font-bold">Account Session</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-primary/10" />
                <DropdownMenuItem className="py-3 cursor-pointer" asChild>
                  <Link href="/admin" className="flex items-center gap-3">
                    <Shield className="h-4 w-4 text-primary" />
                    <span>Admin Console</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem className="py-3 cursor-pointer text-destructive focus:text-destructive" onClick={handleLogout}>
                  <LogOut className="h-4 w-4 mr-3" />
                  <span>Logout</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild variant="ghost" size="sm" className="hidden md:flex font-bold hover:text-primary hover:bg-primary/5">
              <Link href="/admin/login">Admin Login</Link>
            </Button>
          )}

          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="hover:bg-primary/5">
                  <Menu className="h-6 w-6" />
                  <span className="sr-only">Open menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-full border-l border-primary/10 bg-background/95 backdrop-blur-xl">
                <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
                <div className="flex h-full flex-col">
                  <div className="flex items-center justify-between border-b border-primary/10 pb-4">
                    <Link href="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                      <Logo width={40} height={40}/>
                      <span className="font-headline text-xl font-bold">BetterPlugins</span>
                    </Link>
                    <SheetTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <X className="h-6 w-6" />
                      </Button>
                    </SheetTrigger>
                  </div>
                  <nav className="mt-12 flex flex-col items-center gap-8">
                    {navLinks.map((link) => renderLink(link, true))}
                    {user ? (
                      <Button onClick={handleLogout} variant="destructive" className="w-full h-14 text-lg font-bold">
                        Logout Session
                      </Button>
                    ) : (
                      <Button asChild className="w-full h-14 text-lg font-bold shadow-lg shadow-primary/20">
                        <Link href="/admin/login" onClick={() => setMobileMenuOpen(false)}>Admin Access</Link>
                      </Button>
                    )}
                  </nav>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
