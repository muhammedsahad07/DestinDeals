"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { Shop } from "@/types";
import { ShopCard } from "@/components/shop-card";
import { Heart, User, LogOut, ArrowRight, Home } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";

export default function ProfilePage() {
    const { user, userProfile, logout, loading: authLoading } = useAuth();
    const router = useRouter();
    const [favoriteShops, setFavoriteShops] = useState<Shop[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.push("/");
            return;
        }

        async function fetchFavoriteShops() {
            if (!userProfile?.favoriteShopIds || userProfile.favoriteShopIds.length === 0) {
                setLoading(false);
                return;
            }

            try {
                const shopPromises = userProfile.favoriteShopIds.map(id => getDoc(doc(db, "shops", id)));
                const shopSnapshots = await Promise.all(shopPromises);
                const shops = shopSnapshots
                    .filter(snap => snap.exists())
                    .map(snap => ({ id: snap.id, ...snap.data() } as Shop));
                setFavoriteShops(shops);
            } catch (error) {
                console.error("Error fetching favorite shops", error);
            } finally {
                setLoading(false);
            }
        }

        fetchFavoriteShops();
    }, [user, userProfile, authLoading, router]);

    if (authLoading || loading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-[#1B4332]">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="min-h-screen bg-background text-[#1B4332]">
            <div className="container max-w-6xl mx-auto py-10 px-4">
                
                {/* Hero Profile Header */}
                <div className="card bg-white shadow-sm border border-[#EAF3EC] mb-10 overflow-hidden">
                    <div className="h-32 bg-[#1B4332]/10 w-full relative"></div>
                    <div className="px-8 pb-8">
                        <div className="flex flex-col md:flex-row items-center md:items-end -mt-16 mb-4 gap-6">
                            <div className="avatar">
                                <div className="w-32 h-32 rounded-full ring-4 ring-white shadow-md bg-white flex items-center justify-center overflow-hidden relative">
                                    {user.photoURL ? (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img src={user.photoURL} alt={user.displayName || "Avatar"} />
                                    ) : (
                                        <User className="h-16 w-16 text-[#A8D5BA]" />
                                    )}
                                </div>
                            </div>
                            
                            <div className="flex-1 text-center md:text-left">
                                <h1 className="text-4xl font-serif font-bold text-[#1B4332] mb-1">{user.displayName || "User"}</h1>
                                <p className="text-[#1B4332]/70 font-medium">{user.email}</p>
                            </div>

                            <div className="flex gap-3">
                                <button onClick={logout} className="btn btn-outline border-[#1B4332] text-[#1B4332] hover:bg-[#1B4332] hover:text-white rounded-full px-6">
                                    <LogOut className="h-4 w-4 mr-2" />
                                    Sign Out
                                </button>
                                {userProfile?.role === "shop_owner" && (
                                    <Link href="/dashboard/shop" className="btn bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-full border-none px-6">
                                        Shop Dashboard <ArrowRight className="h-4 w-4 ml-1" />
                                    </Link>
                                )}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-[#EAF3EC]">
                            <div>
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1B4332]/50 mb-1">Account Role</h3>
                                <div className="badge bg-[#EAF3EC] text-[#1B4332] border-none font-medium text-sm px-3 py-3 capitalize">
                                    {userProfile?.role || 'user'}
                                </div>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1B4332]/50 mb-1">Favorited Shops</h3>
                                <p className="text-2xl font-serif font-bold">{favoriteShops.length}</p>
                            </div>
                            <div>
                                <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1B4332]/50 mb-1">Member Since</h3>
                                <p className="text-lg font-serif">
                                    {userProfile?.createdAt?.toDate().toLocaleDateString('en-US', { month: 'long', year: 'numeric'}) || "Recently"}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Favorite Shops Grid */}
                <div className="mb-6 flex justify-between items-end">
                    <div>
                        <h2 className="text-3xl font-serif font-bold text-[#1B4332] flex items-center gap-2">
                            <Heart className="h-6 w-6 text-[#1B4332] fill-[#1B4332]" /> 
                            Your Favorite Shops
                        </h2>
                        <p className="text-[#1B4332]/70 mt-1">Easily track deals from stores you love.</p>
                    </div>
                    <Link href="/shops" className="text-sm font-semibold underline underline-offset-4 hover:text-[#2D6A4F] hidden sm:block">
                        Explore more shops
                    </Link>
                </div>

                {favoriteShops.length === 0 ? (
                    <div className="card bg-white border border-dashed border-[#A8D5BA] py-16 text-center shadow-sm">
                        <div className="mx-auto w-16 h-16 bg-[#EAF3EC] rounded-full flex items-center justify-center mb-4">
                            <Heart className="h-8 w-8 text-[#A8D5BA]" />
                        </div>
                        <h3 className="text-xl font-serif font-bold mb-2">No favorites yet</h3>
                        <p className="text-[#1B4332]/60 mb-6 max-w-sm mx-auto">
                            When you discover a supermarket you like, click the heart icon to save it here for quick access later.
                        </p>
                        <Link href="/shops" className="btn bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-full border-none">
                            Discover Shops
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {favoriteShops.map((shop) => (
                            <ShopCard key={shop.id} shop={shop} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
