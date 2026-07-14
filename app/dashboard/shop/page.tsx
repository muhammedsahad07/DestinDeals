"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy, deleteDoc, doc } from "firebase/firestore";
import { Shop, Deal } from "@/types";
import { Plus, BarChart3, Store, Tag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function ShopDashboardContent() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const isPendingQuery = searchParams.get("pending") === "true";

    const [shop, setShop] = useState<Shop | null>(null);
    const [deals, setDeals] = useState<Deal[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.push("/");
            return;
        }

        async function fetchShopData() {
            try {
                const q = query(collection(db, "shops"), where("ownerId", "==", user!.uid));
                const querySnapshot = await getDocs(q);

                if (!querySnapshot.empty) {
                    const shopDoc = querySnapshot.docs[0];
                    const shopData = { id: shopDoc.id, ...shopDoc.data() } as Shop;
                    setShop(shopData);

                    if (shopData.status === "approved") {
                        const dealsQuery = query(
                            collection(db, "deals"),
                            where("shopId", "==", shopData.id),
                            orderBy("createdAt", "desc")
                        );
                        const dealsSnapshot = await getDocs(dealsQuery);
                        const dealsList = dealsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deal));
                        setDeals(dealsList);
                    }
                }
            } catch (error) {
                console.error("Error fetching shop data", error);
            } finally {
                setLoading(false);
            }
        }

        fetchShopData();
    }, [user, authLoading, router]);

    const handleDeleteDeal = async (dealId: string) => {
        if (!confirm("Are you sure you want to delete this deal? This action cannot be undone.")) return;

        try {
            await deleteDoc(doc(db, "deals", dealId));
            setDeals(prevDeals => prevDeals.filter(deal => deal.id !== dealId));
        } catch (error) {
            console.error("Error deleting deal:", error);
            alert("Failed to delete the deal. Please try again.");
        }
    };

    if (loading || authLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-[#1B4332]">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    if (!shop) {
        return (
            <div className="container max-w-4xl py-10">
                <div className="card bg-white border border-[#EAF3EC] shadow-sm text-center p-10">
                    <div className="card-body items-center">
                        <Store className="h-12 w-12 text-[#A8D5BA] mb-4" />
                        <h2 className="card-title text-2xl font-serif text-[#1B4332]">No Shop Found</h2>
                        <p className="text-[#1B4332]/70 mb-6">
                            You haven&apos;t registered a shop yet. Start selling today!
                        </p>
                        <Link href="/shop/register" className="btn bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-full border-none px-8">
                            Register Shop
                        </Link>
                    </div>
                </div>
            </div>
        )
    }

    return (
        <div className="container max-w-6xl py-8 space-y-8 text-[#1B4332]">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-serif font-bold tracking-tight text-[#1B4332]">Shop Dashboard</h1>
                    <p className="text-[#1B4332]/70 font-medium">Manage your shop and deals</p>
                </div>

                {shop.status === "approved" && (
                    <Link href="/dashboard/shop/deals/new" className="btn bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-full border-none">
                        <Plus className="mr-2 h-4 w-4" /> Post New Deal
                    </Link>
                )}
            </div>

            {/* Shop Statistics - DaisyUI Stats */}
            <div className="stats shadow-sm w-full border border-[#EAF3EC] bg-white text-[#1B4332]">
                <div className="stat">
                    <div className="stat-figure text-[#A8D5BA]">
                        <Store className="h-8 w-8" />
                    </div>
                    <div className="stat-title text-[#1B4332]/70 font-medium uppercase text-xs">Shop Status</div>
                    <div className="stat-value text-3xl font-serif capitalize">{shop.status}</div>
                    <div className="stat-desc text-[#1B4332]/50">
                        {shop.status === "pending" ? "Waiting for admin approval" : "Your shop is live"}
                    </div>
                </div>

                <div className="stat">
                    <div className="stat-figure text-[#A8D5BA]">
                        <Tag className="h-8 w-8" />
                    </div>
                    <div className="stat-title text-[#1B4332]/70 font-medium uppercase text-xs">Active Deals</div>
                    <div className="stat-value text-3xl font-serif">{deals.length}</div>
                    <div className="stat-desc text-[#1B4332]/50">Deals currently visible</div>
                </div>

                <div className="stat">
                    <div className="stat-figure text-[#A8D5BA]">
                        <BarChart3 className="h-8 w-8" />
                    </div>
                    <div className="stat-title text-[#1B4332]/70 font-medium uppercase text-xs">Total Views</div>
                    <div className="stat-value text-3xl font-serif">{deals.reduce((acc, deal) => acc + (deal.views || 0), 0)}</div>
                    <div className="stat-desc text-[#1B4332]/50">Impressions across all deals</div>
                </div>
            </div>

            {(shop.status === "pending" || isPendingQuery) && (
                <div role="alert" className="alert bg-[#FFF8E6] border-[#FAD02E]/40 text-[#1B4332] rounded-xl shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" className="stroke-[#FBB666] shrink-0 h-6 w-6" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    <div>
                        <h3 className="font-bold">Application Pending</h3>
                        <div className="text-sm">Your shop application is currently under review. You will be able to post deals once an admin approves your shop.</div>
                    </div>
                </div>
            )}

            {/* Deals List & Analytics */}
            {shop.status === "approved" && (
                <div className="card bg-white border border-[#EAF3EC] shadow-sm">
                    <div className="card-body">
                        <div className="flex justify-between items-center border-b border-[#EAF3EC] pb-4 mb-6">
                            <h2 className="card-title font-serif text-2xl text-[#1B4332]">Your Deals</h2>
                        </div>

                        {deals.length === 0 ? (
                            <div className="text-center py-10">
                                <div className="mx-auto w-16 h-16 bg-[#EAF3EC] rounded-full flex items-center justify-center mb-4">
                                    <Tag className="h-8 w-8 text-[#A8D5BA]" />
                                </div>
                                <h3 className="font-serif text-xl font-bold mb-2">No deals posted yet</h3>
                                <p className="text-[#1B4332]/60 mb-6 max-w-sm mx-auto">
                                    Create your first deal to start attracting nearby customers to your shop.
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto mt-2">
                                <table className="table table-zebra table-pin-rows">
                                    <thead>
                                        <tr className="text-[#1B4332]/50 font-bold uppercase text-xs border-[#EAF3EC]">
                                            <th>Deal Image</th>
                                            <th>Details</th>
                                            <th>Status</th>
                                            <th>Performance</th>
                                            <th className="text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {deals.map(deal => (
                                            <tr key={deal.id} className="border-[#EAF3EC] hover:bg-black/5">
                                                <td>
                                                    <div className="avatar">
                                                        <div className="w-16 h-16 rounded-lg ring-1 ring-[#1B4332]/10 relative">
                                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                                            <img src={deal.imageUrl} alt={deal.title} className="object-cover" />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="font-bold text-[#1B4332] text-lg mb-1">{deal.title}</div>
                                                    <div className="flex gap-2 text-sm flex-wrap max-w-xs">
                                                        {deal.tags.map(tag => (
                                                            <span key={tag} className="badge bg-[#EAF3EC] text-[#1B4332] border-none font-medium text-xs">
                                                                {tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="badge badge-success badge-outline bg-green-50 text-green-700 font-bold text-xs">Active</div>
                                                </td>
                                                <td>
                                                    <div className="flex items-center gap-2 text-[#1B4332]/60 text-sm font-medium">
                                                        <BarChart3 className="h-4 w-4" />
                                                        {deal.views || 0} views
                                                    </div>
                                                </td>
                                                <td className="text-right">
                                                    <button
                                                        onClick={() => handleDeleteDeal(deal.id)}
                                                        className="btn btn-ghost btn-sm text-red-500 hover:bg-red-50 hover:text-red-600 rounded-full"
                                                        aria-label="Delete deal"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default function ShopDashboardPage() {
    return (
        <Suspense fallback={
            <div className="flex h-screen items-center justify-center bg-background text-[#1B4332]">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        }>
            <ShopDashboardContent />
        </Suspense>
    );
}
