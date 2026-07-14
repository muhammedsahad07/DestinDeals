"use client";

import Link from "next/link";
import { useAuth, AuthProvider } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogOut, User, Store, LayoutDashboard, Menu } from "lucide-react";

export function Navbar() {
    const { user, userProfile, signInWithGoogle, logout } = useAuth();

    return (
        <nav className="border-b bg-[#F9F8F3]/95 backdrop-blur supports-[backdrop-filter]:bg-[#F9F8F3]/60 shadow-sm border-none sticky top-0 z-50">
            <div className="container flex h-16 max-w-screen-2xl items-center justify-between">

                {/* Mobile Menu & Logo */}
                <div className="flex items-center md:hidden">
                    <div className="dropdown">
                        <div tabIndex={0} role="button" className="btn btn-ghost pl-0 pr-2">
                            <Menu className="h-6 w-6 text-[#1B4332]" />
                        </div>
                        <ul tabIndex={0} className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-white rounded-box w-52 text-[#1B4332] font-semibold">
                            <li><Link href="/explore">Explore</Link></li>
                            <li><Link href="/deals">Deals</Link></li>
                            <li><Link href="/shops">Shops</Link></li>
                        </ul>
                    </div>
                    <Link href="/" className="flex items-center space-x-2 text-[#1B4332]">
                        <Store className="h-6 w-6" />
                        <span className="font-serif text-lg font-bold">DestinDeals</span>
                    </Link>
                </div>

                {/* Desktop Menu & Logo */}
                <div className="mr-4 hidden md:flex items-center">
                    <Link href="/" className="mr-6 flex items-center space-x-2 text-[#1B4332] hover:text-[#2d6a4f] transition-colors">
                        <Store className="h-6 w-6" />
                        <span className="font-serif text-xl font-bold inline-block">
                            DestinDeals
                        </span>
                    </Link>
                    <nav className="flex items-center space-x-6 text-sm font-medium">
                        <Link
                            href="/explore"
                            className="transition-colors text-[#1B4332]/80 hover:text-[#1B4332] font-semibold"
                        >
                            Explore
                        </Link>
                        <Link
                            href="/deals"
                            className="transition-colors text-[#1B4332]/80 hover:text-[#1B4332] font-semibold"
                        >
                            Deals
                        </Link>
                        <Link
                            href="/shops"
                            className="transition-colors text-[#1B4332]/80 hover:text-[#1B4332] font-semibold"
                        >
                            Shops
                        </Link>
                    </nav>
                </div>

                <div className="flex flex-1 items-center justify-end space-x-2">

                    {user ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={user.photoURL || ""} alt={user.displayName || ""} />
                                        <AvatarFallback>{user.displayName?.charAt(0) || "U"}</AvatarFallback>
                                    </Avatar>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent className="w-56" align="end" forceMount>
                                <DropdownMenuLabel className="font-normal">
                                    <div className="flex flex-col space-y-1">
                                        <p className="text-sm font-medium leading-none">{user.displayName}</p>
                                        <p className="text-xs leading-none text-muted-foreground">
                                            {user.email}
                                        </p>
                                    </div>
                                </DropdownMenuLabel>
                                <DropdownMenuSeparator />
                                <DropdownMenuItem asChild>
                                    <Link href="/profile">
                                        <User className="mr-2 h-4 w-4" />
                                        <span>Profile</span>
                                    </Link>
                                </DropdownMenuItem>

                                {userProfile?.role === "shop_owner" && (
                                    <DropdownMenuItem asChild>
                                        <Link href="/dashboard/shop">
                                            <Store className="mr-2 h-4 w-4" />
                                            <span>Shop Dashboard</span>
                                        </Link>
                                    </DropdownMenuItem>
                                )}

                                {userProfile?.role === "admin" && (
                                    <DropdownMenuItem asChild>
                                        <Link href="/dashboard/admin">
                                            <LayoutDashboard className="mr-2 h-4 w-4" />
                                            <span>Admin Dashboard</span>
                                        </Link>
                                    </DropdownMenuItem>
                                )}

                                <DropdownMenuSeparator />
                                <DropdownMenuItem onClick={logout}>
                                    <LogOut className="mr-2 h-4 w-4" />
                                    <span>Log out</span>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        <Button onClick={signInWithGoogle} variant="outline" size="sm">
                            Sign In
                        </Button>
                    )}
                </div>
            </div>
        </nav>
    );
}
