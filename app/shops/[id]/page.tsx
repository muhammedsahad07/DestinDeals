"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, getDoc, collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { Shop, Deal } from "@/types";
import { DealCard } from "@/components/deal-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Store, Navigation, Heart, Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useAuth } from "@/components/auth-provider";

export default function ShopDetailsPage() {
    const params = useParams();
    const shopId = params.id as string;

    const { user, userProfile, toggleFavorite } = useAuth();
    const isFavorite = userProfile?.favoriteShopIds?.includes(shopId);

    const [shop, setShop] = useState<Shop | null>(null);
    const [deals, setDeals] = useState<Deal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchShopAndDeals() {
            if (!shopId) return;
            setLoading(true);
            try {
                // 1. Fetch Shop details
                const shopRef = doc(db, "shops", shopId);
                const shopSnap = await getDoc(shopRef);

                if (shopSnap.exists()) {
                    setShop({ id: shopSnap.id, ...shopSnap.data() } as Shop);
                } else {
                    setShop(null);
                    setLoading(false);
                    return;
                }

                // 2. Fetch Active Deals for this shop
                const dealsQuery = query(
                    collection(db, "deals"),
                    where("shopId", "==", shopId),
                    orderBy("createdAt", "desc")
                );

                const dealsSnap = await getDocs(dealsQuery);
                const dealsData = dealsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deal));

                // Time filter active deals
                const now = new Date();
                const activeDeals = dealsData.filter(deal => {
                    let isTimeValid = true;
                    if (deal.startDate && deal.startDate.toDate() > now) {
                        isTimeValid = false;
                    }
                    if (deal.endDate && deal.endDate.toDate() < now) {
                        isTimeValid = false;
                    }
                    return isTimeValid;
                });

                setDeals(activeDeals);
            } catch (error) {
                console.error("Error fetching shop details", error);
            } finally {
                setLoading(false);
            }
        }
        fetchShopAndDeals();
    }, [shopId]);

    if (loading) {
        return (
            <div className="flex justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
            </div>
        );
    }

    if (!shop) {
        return (
            <div className="container py-20 text-center">
                <h1 className="text-2xl font-bold mb-2">Shop Not Found</h1>
                <p className="text-muted-foreground">The shop you are looking for does not exist or has been removed.</p>
            </div>
        );
    }

    return (
        <div className="container py-8 max-w-screen-2xl">
            <div className="flex flex-col lg:flex-row gap-8 items-start">

                {/* Left Sidebar (Shop Details) */}
                <div className="w-full lg:w-80 shrink-0 lg:sticky lg:top-20">
                    <div className="rounded-xl border bg-card text-card-foreground shadow overflow-hidden flex flex-col">
                        <div className="relative h-32 w-full bg-muted shrink-0">
                            {shop.coverImageUrl ? (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img
                                    src={shop.coverImageUrl}
                                    alt={`${shop.name} cover`}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-secondary/50">
                                    <Store className="h-10 w-10 text-muted-foreground/30" />
                                </div>
                            )}
                            <div className="absolute -bottom-10 left-6 h-20 w-20 rounded-full border-4 border-background bg-background overflow-hidden shadow-sm flex items-center justify-center">
                                {shop.logoUrl ? (
                                    /* eslint-disable-next-line @next/next/no-img-element */
                                    <img
                                        src={shop.logoUrl}
                                        alt={`${shop.name} logo`}
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <Store className="h-8 w-8 text-muted-foreground" />
                                )}
                            </div>
                        </div>

                        <div className="pt-14 p-6 flex flex-col gap-4">
                            <div>
                                <h1 className="text-3xl font-serif font-bold leading-tight mb-2 text-[#1B4332]">{shop.name}</h1>
                                <div className="flex items-center gap-2 text-gray-500 font-medium text-sm">
                                    <MapPin className="h-4 w-4 text-red-500" />
                                    {shop.district}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <span className="badge border-none bg-[#EAF3EC] text-[#1B4332] px-3 py-3 font-medium rounded-full text-xs capitalize">
                                    {shop.type}
                                </span>
                                {user && (
                                    <button
                                        onClick={() => toggleFavorite(shop.id)}
                                        className="btn btn-sm rounded-full bg-white border-gray-200 shadow-sm text-[#1B4332] hover:bg-gray-50 hover:border-gray-200 mt-1"
                                    >
                                        <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-400"}`} />
                                        {isFavorite ? 'Favorited' : 'Favorite'}
                                    </button>
                                )}
                            </div>

                            <p className="text-sm text-gray-600 font-medium leading-relaxed pt-4 border-t border-gray-100">
                                {shop.address ? shop.address : `Visit ${shop.name} in ${shop.district} for exclusive DestinDeals and daily offers.`}
                            </p>

                            {shop.location && (
                                <div className="pt-2">
                                    <button
                                        className="btn w-full bg-[#1B4332] text-white hover:bg-[#2d6a4f] rounded-full border-none shadow-sm"
                                        onClick={() => window.open(`https://www.google.com/maps/dir/?api=1&destination=${shop.location.latitude},${shop.location.longitude}`, '_blank')}
                                    >
                                        <Navigation className="mr-2 h-4 w-4" />
                                        Navigate to Shop
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Main Content (Deals) */}
                <div className="flex-1 min-w-0 w-full space-y-6">
                    <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <h2 className="text-3xl font-serif font-bold text-[#1B4332] tracking-tight">Current Deals ({deals.length})</h2>
                    </div>

                    {deals.length === 0 ? (
                        <div className="text-center py-20 border-none rounded-2xl bg-white shadow-sm">
                            <Store className="mx-auto h-10 w-10 text-gray-300 mb-4" />
                            <h3 className="text-lg font-serif font-bold text-[#1B4332]">No active deals</h3>
                            <p className="text-gray-500 font-medium">This shop currently has no active offers.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                            {deals.map(deal => (
                                <DealCard key={deal.id} deal={deal} activeDealsCount={deals.length} />
                            ))}
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
}
