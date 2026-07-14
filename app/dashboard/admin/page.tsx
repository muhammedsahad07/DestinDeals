"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, doc, updateDoc, orderBy, deleteDoc } from "firebase/firestore";
import { Shop, Deal } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, Store, MapPin, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Loader2 } from "lucide-react";

export default function AdminDashboardPage() {
    const { user, userProfile, loading: authLoading } = useAuth();
    const router = useRouter();

    const [adminView, setAdminView] = useState<"overview" | "shops" | "deals">("overview");
    const [pendingShops, setPendingShops] = useState<Shop[]>([]);
    const [allShops, setAllShops] = useState<Shop[]>([]);
    const [allDeals, setAllDeals] = useState<any[]>([]);
    const [timeFilter, setTimeFilter] = useState<string>("all");
    const [viewBy, setViewBy] = useState<"deals" | "shops">("deals");
    const [loading, setLoading] = useState(true);

    const getFilteredTopDeals = () => {
        const now = new Date();
        const filtered = allDeals.filter(deal => {
            if (timeFilter === "all") return true;

            const createdAt = deal.createdAt?.toDate ? deal.createdAt.toDate() : (deal.createdAt ? new Date(deal.createdAt as any) : null);
            if (!createdAt) return true;

            if (timeFilter === "24h") {
                return (now.getTime() - createdAt.getTime()) <= 24 * 60 * 60 * 1000;
            }
            if (timeFilter === "week") {
                return (now.getTime() - createdAt.getTime()) <= 7 * 24 * 60 * 60 * 1000;
            }
            if (timeFilter === "30days") {
                return (now.getTime() - createdAt.getTime()) <= 30 * 24 * 60 * 60 * 1000;
            }
            if (timeFilter === "month") {
                return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
            }
            return true;
        });

        // Sort and get top 10
        return filtered
            .filter(d => (d.views || 0) > 0)
            .sort((a, b) => (b.views || 0) - (a.views || 0))
            .slice(0, 10);
    };

    const getFilteredTopShops = () => {
        const now = new Date();
        const filteredDeals = allDeals.filter(deal => {
            if (timeFilter === "all") return true;

            const createdAt = deal.createdAt?.toDate ? deal.createdAt.toDate() : (deal.createdAt ? new Date(deal.createdAt as any) : null);
            if (!createdAt) return true;

            if (timeFilter === "24h") {
                return (now.getTime() - createdAt.getTime()) <= 24 * 60 * 60 * 1000;
            }
            if (timeFilter === "week") {
                return (now.getTime() - createdAt.getTime()) <= 7 * 24 * 60 * 60 * 1000;
            }
            if (timeFilter === "30days") {
                return (now.getTime() - createdAt.getTime()) <= 30 * 24 * 60 * 60 * 1000;
            }
            if (timeFilter === "month") {
                return createdAt.getMonth() === now.getMonth() && createdAt.getFullYear() === now.getFullYear();
            }
            return true;
        });

        const shopViewsMap: Record<string, number> = {};

        filteredDeals.forEach(deal => {
            if (deal.shopId && deal.views) {
                shopViewsMap[deal.shopId] = (shopViewsMap[deal.shopId] || 0) + deal.views;
            }
        });

        const shopAggregates = Object.entries(shopViewsMap).map(([shopId, views]) => {
            const shop = allShops.find(s => s.id === shopId);
            return {
                id: shopId,
                name: shop ? (shop.name.length > 25 ? shop.name.substring(0, 25) + '...' : shop.name) : 'Unknown Shop',
                views: views
            };
        });

        return shopAggregates
            .filter(s => s.views > 0)
            .sort((a, b) => b.views - a.views)
            .slice(0, 10);
    };

    useEffect(() => {
        if (authLoading) return;

        // Check if user is admin
        if (!user || userProfile?.role !== "admin") {
            // Redirect non-admins
            router.push("/");
            return;
        }

        async function fetchDashboardData() {
            try {
                // Fetch All Shops for the 'Manage Shops' view and Name Mapping
                const qAll = query(collection(db, "shops"));
                const allShopsSnapshot = await getDocs(qAll);
                const aShops = allShopsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Shop));
                setAllShops(aShops);

                // Set Pending Shops by filtering allShops
                const pShops = aShops.filter(s => s.status === "pending").sort((a, b) => {
                    const dateA = a.createdAt?.toDate ? a.createdAt.toDate().getTime() : 0;
                    const dateB = b.createdAt?.toDate ? b.createdAt.toDate().getTime() : 0;
                    return dateB - dateA;
                });
                setPendingShops(pShops);

                // Fetch All Deals to sort/filter in memory (MVP approach)
                const dealsQ = query(collection(db, "deals"));
                const dealsSnapshot = await getDocs(dealsQ);

                const fetchedDeals = dealsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
                setAllDeals(fetchedDeals);

            } catch (error) {
                console.error("Error fetching admin data", error);
            } finally {
                setLoading(false);
            }
        }

        fetchDashboardData();
    }, [user, userProfile, authLoading, router]);

    const handleApprove = async (shopId: string) => {
        try {
            const shopToApprove = pendingShops.find(s => s.id === shopId);

            await updateDoc(doc(db, "shops", shopId), {
                status: "approved"
            });

            // Update local state
            setPendingShops(prev => prev.filter(s => s.id !== shopId));
            setAllShops(prev => prev.map(s => s.id === shopId ? { ...s, status: "approved" } : s));

            // Elevate the user to 'shop_owner'
            if (shopToApprove && shopToApprove.ownerId) {
                await updateDoc(doc(db, "users", shopToApprove.ownerId), {
                    role: "shop_owner"
                });
            }
        } catch (error) {
            console.error("Error approving shop", error);
        }
    };

    const handleReject = async (shopId: string) => {
        if (!confirm("Are you sure you want to reject this shop?")) return;
        try {
            await updateDoc(doc(db, "shops", shopId), {
                status: "rejected"
            });
            setPendingShops(prev => prev.filter(s => s.id !== shopId));
            setAllShops(prev => prev.map(s => s.id === shopId ? { ...s, status: "rejected" } : s));
        } catch (error) {
            console.error("Error rejecting shop", error);
        }
    };

    const handleDeleteShop = async (shopId: string) => {
        if (!confirm("WARNING: Are you sure you want to permanently delete this shop and all its deals? This action cannot be undone.")) return;

        try {
            // Delete the shop
            await deleteDoc(doc(db, "shops", shopId));
            setAllShops(prev => prev.filter(s => s.id !== shopId));
            setPendingShops(prev => prev.filter(s => s.id !== shopId));

            // Query and delete all deals associated with this shop
            const dealsToDelete = allDeals.filter(d => d.shopId === shopId);
            for (const deal of dealsToDelete) {
                await deleteDoc(doc(db, "deals", deal.id));
            }
            setAllDeals(prev => prev.filter(d => d.shopId !== shopId));

            alert("Shop and its associated deals deleted successfully.");
        } catch (error) {
            console.error("Error deleting shop", error);
            alert("An error occurred while deleting the shop.");
        }
    };

    const handleDeleteDeal = async (dealId: string) => {
        if (!confirm("Are you sure you want to permanently delete this deal?")) return;

        try {
            await deleteDoc(doc(db, "deals", dealId));
            setAllDeals(prev => prev.filter(d => d.id !== dealId));
        } catch (error) {
            console.error("Error deleting deal", error);
            alert("An error occurred while deleting the deal.");
        }
    };

    if (loading || authLoading) {
        return (
            <div className="flex h-[50vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
            </div>
        );
    }

    return (
        <div className="container max-w-6xl py-8 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
                    <p className="text-muted-foreground">Manage shop approvals and users</p>
                </div>
                <div className="flex space-x-2 bg-muted p-1 rounded-lg">
                    <button
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${adminView === 'overview' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:bg-background/50'}`}
                        onClick={() => setAdminView('overview')}
                    >
                        Overview
                    </button>
                    <button
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${adminView === 'shops' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:bg-background/50'}`}
                        onClick={() => setAdminView('shops')}
                    >
                        Manage Shops
                    </button>
                    <button
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${adminView === 'deals' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:bg-background/50'}`}
                        onClick={() => setAdminView('deals')}
                    >
                        Manage Deals
                    </button>
                </div>
            </div>

            {adminView === "overview" && (
                <>
                    <div className="space-y-4 mb-12">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                            <h2 className="text-xl font-semibold">Top Performing {viewBy === "deals" ? "Deals" : "Shops"} (Platform-wide)</h2>
                            <div className="flex flex-col sm:flex-row gap-3">
                                <select
                                    className="select select-bordered select-sm rounded-full bg-[#EAF3EC] text-[#1B4332] font-semibold border-none focus:outline-none w-[140px]"
                                    value={viewBy}
                                    onChange={(e) => setViewBy(e.target.value as "deals" | "shops")}
                                >
                                    <option value="deals">View by: Deals</option>
                                    <option value="shops">View by: Shops</option>
                                </select>
                                <select
                                    className="select select-bordered select-sm rounded-full bg-white shadow-sm border-none text-[#1B4332] font-medium focus:outline-none focus:ring-2 focus:ring-[#EAF3EC] w-[140px]"
                                    value={timeFilter}
                                    onChange={(e) => setTimeFilter(e.target.value)}
                                >
                                    <option value="all">All Time</option>
                                    <option value="24h">Last 24 Hours</option>
                                    <option value="week">Last 7 Days</option>
                                    <option value="30days">Last 30 Days</option>
                                    <option value="month">This Month</option>
                                </select>
                            </div>
                        </div>
                        <Card>
                            <CardContent className="pt-6">
                                {(viewBy === "deals" ? getFilteredTopDeals() : getFilteredTopShops()).length === 0 ? (
                                    <div className="text-center py-10 text-muted-foreground">
                                        Not enough data to display top {viewBy} for this period.
                                    </div>
                                ) : (
                                    <div className="w-full h-[350px]">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <BarChart
                                                data={viewBy === "deals"
                                                    ? getFilteredTopDeals().map(d => ({
                                                        name: d.title.length > 25 ? d.title.substring(0, 25) + '...' : d.title,
                                                        views: d.views || 0,
                                                    }))
                                                    : getFilteredTopShops()
                                                }
                                                layout="vertical"
                                                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                                            >
                                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#EAF3EC" />
                                                <XAxis type="number" hide />
                                                <YAxis
                                                    dataKey="name"
                                                    type="category"
                                                    axisLine={false}
                                                    tickLine={false}
                                                    tick={{ fill: '#1B4332', fontSize: 12 }}
                                                    width={150}
                                                />
                                                <Tooltip
                                                    cursor={{ fill: '#EAF3EC', opacity: 0.4 }}
                                                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                                                />
                                                <Bar dataKey="views" fill={viewBy === "deals" ? "#A8D5BA" : "#1B4332"} radius={[0, 4, 4, 0]} maxBarSize={40} />
                                            </BarChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>

                    <div className="space-y-4">
                        <h2 className="text-xl font-semibold">Pending Approvals ({pendingShops.length})</h2>

                        {pendingShops.length === 0 ? (
                            <Card>
                                <CardContent className="py-10 text-center text-muted-foreground">
                                    No pending shop applications.
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                                {pendingShops.map(shop => (
                                    <Card key={shop.id} className="overflow-hidden">
                                        {shop.coverImageUrl && (
                                            <div className="h-40 w-full bg-muted relative">
                                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                                <img src={shop.coverImageUrl} alt={shop.name} className="object-cover h-full w-full" />
                                            </div>
                                        )}
                                        <CardHeader className="pb-2">
                                            <div className="flex justify-between items-start">
                                                <CardTitle className="line-clamp-1">{shop.name}</CardTitle>
                                                <Badge variant="outline">{shop.type}</Badge>
                                            </div>
                                            <CardDescription className="flex items-center mt-1">
                                                <MapPin className="h-3 w-3 mr-1" />
                                                {shop.district}
                                            </CardDescription>
                                        </CardHeader>
                                        <CardContent className="text-sm space-y-2">
                                            <div>
                                                <span className="font-semibold">Address:</span> {shop.address}
                                            </div>
                                            {/* Add map preview modal here if needed */}
                                        </CardContent>
                                        <CardFooter className="flex justify-between border-t pt-4 bg-muted/50">
                                            <Button
                                                variant="destructive"
                                                size="sm"
                                                onClick={() => handleReject(shop.id)}
                                            >
                                                <X className="h-4 w-4 mr-1" /> Reject
                                            </Button>
                                            <Button
                                                variant="default"
                                                size="sm"
                                                className="bg-green-600 hover:bg-green-700"
                                                onClick={() => handleApprove(shop.id)}
                                            >
                                                <Check className="h-4 w-4 mr-1" /> Approve
                                            </Button>
                                        </CardFooter>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {adminView === "shops" && (
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Manage Shops</h2>
                    {allShops.length === 0 ? (
                        <div className="text-muted-foreground text-center py-10">No shops available.</div>
                    ) : (
                        <div className="rounded-md border">
                            <table className="w-full text-sm text-left">
                                <thead className="border-b bg-muted/50 text-muted-foreground">
                                    <tr>
                                        <th className="p-4 font-medium">Name</th>
                                        <th className="p-4 font-medium">District</th>
                                        <th className="p-4 font-medium">Status</th>
                                        <th className="p-4 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allShops.map(shop => (
                                        <tr key={shop.id} className="border-b last:border-0 hover:bg-muted/30">
                                            <td className="p-4 font-medium">{shop.name}</td>
                                            <td className="p-4">{shop.district}</td>
                                            <td className="p-4">
                                                <Badge variant={shop.status === 'approved' ? 'default' : shop.status === 'pending' ? 'outline' : 'destructive'}
                                                    className={shop.status === 'approved' ? 'bg-green-600' : ''}>
                                                    {shop.status}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-right">
                                                <Button size="sm" variant="destructive" className="bg-red-600 hover:bg-red-700 text-white" onClick={() => handleDeleteShop(shop.id)}>
                                                    <Trash2 className="h-4 w-4 mr-1" /> Delete
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}

            {adminView === "deals" && (
                <div className="space-y-4">
                    <h2 className="text-xl font-semibold">Manage Deals</h2>
                    {allDeals.length === 0 ? (
                        <div className="text-muted-foreground text-center py-10">No deals available.</div>
                    ) : (
                        <div className="rounded-md border">
                            <table className="w-full text-sm text-left">
                                <thead className="border-b bg-muted/50 text-muted-foreground">
                                    <tr>
                                        <th className="p-4 font-medium">Title</th>
                                        <th className="p-4 font-medium">Shop ID / District</th>
                                        <th className="p-4 font-medium">Price</th>
                                        <th className="p-4 font-medium text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allDeals.map(deal => {
                                        const shop = allShops.find(s => s.id === deal.shopId);
                                        return (
                                            <tr key={deal.id} className="border-b last:border-0 hover:bg-muted/30">
                                                <td className="p-4 font-medium line-clamp-2">{deal.title}</td>
                                                <td className="p-4 text-muted-foreground">
                                                    <div>{shop?.name || <span className="text-red-500">Missing Shop</span>}</div>
                                                    <div className="text-xs">{deal.shopDistrict}</div>
                                                </td>
                                                <td className="p-4">
                                                    {deal.priceLogic === 'sale' ? (
                                                        <span>₹{deal.discountedPrice} <span className="line-through text-muted-foreground text-xs">₹{deal.originalPrice}</span></span>
                                                    ) : deal.priceLogic === 'custom' ? (
                                                        <span>{deal.customOfferText}</span>
                                                    ) : (
                                                        <span>₹{deal.originalPrice} (Stock Clearance)</span>
                                                    )}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <Button size="sm" variant="destructive" className="bg-red-600 hover:bg-red-700 text-white" onClick={() => handleDeleteDeal(deal.id)}>
                                                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                                                    </Button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

