"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { Shop } from "@/types";
import { ShopCard } from "@/components/shop-card";
import { Input } from "@/components/ui/input";
import { Search, MapPin, SlidersHorizontal, Store, ExternalLink, Loader2 } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import Link from "next/link";
import * as geofire from "geofire-common";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Label } from "@/components/ui/label";

function ShopsContent() {
    const searchParams = useSearchParams();
    const { user, userProfile } = useAuth();
    const [shops, setShops] = useState<Shop[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    const [selectedDistrict, setSelectedDistrict] = useState<string>(
        searchParams.get("district") || "All"
    );
    const [selectedType, setSelectedType] = useState<string>("All");
    const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
    const [sortBy, setSortBy] = useState<"newest" | "closest">("newest");
    const [favoritesOnly, setFavoritesOnly] = useState(false);

    useEffect(() => {
        async function fetchShops() {
            setLoading(true);
            try {
                // Fetch all approved shops
                const q = query(
                    collection(db, "shops"),
                    where("status", "==", "approved"),
                    orderBy("createdAt", "desc")
                );
                const snapshot = await getDocs(q);
                const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Shop));
                setShops(data);
            } catch (error) {
                console.error("Error fetching shops", error);
            } finally {
                setLoading(false);
            }
        }
        fetchShops();
    }, []);

    const handleUseLocation = () => {
        if (!navigator.geolocation) {
            alert("Geolocation is not supported by your browser");
            return;
        }
        navigator.geolocation.getCurrentPosition(
            (position) => {
                setUserLocation({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                });
                setSortBy("closest");
            },
            () => {
                alert("Unable to retrieve your location");
            }
        );
    };

    const filteredShops = shops.filter(shop => {
        const matchesSearch =
            shop.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            shop.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
            shop.type.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesDistrict = selectedDistrict === "All" || shop.district === selectedDistrict;

        const matchesType = selectedType === "All" || shop.type === selectedType.toLowerCase();

        const matchesFavorites = !favoritesOnly || (userProfile?.favoriteShopIds && userProfile.favoriteShopIds.includes(shop.id));

        return matchesSearch && matchesDistrict && matchesType && matchesFavorites;
    }).map(shop => {
        let distance = undefined;
        if (userLocation && shop.location) {
            distance = geofire.distanceBetween(
                [userLocation.lat, userLocation.lng],
                [shop.location.latitude, shop.location.longitude]
            );
        }
        return { ...shop, distance };
    }).sort((a, b) => {
        if (sortBy === "closest" && a.distance !== undefined && b.distance !== undefined) {
            return a.distance - b.distance;
        }
        return 0;
    });

    const districts = [
        "All", "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam",
        "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", "Kozhikode",
        "Wayanad", "Kannur", "Kasaragod"
    ];

    return (
        <div className="container py-8 max-w-4xl mx-auto space-y-6">

            {/* Top Back Button */}
            <div className="flex justify-center pt-2 pb-6">
                <Link href="/explore" className="btn btn-ghost rounded-full bg-white shadow-sm hover:shadow-md text-[#1B4332] font-medium border-none px-6 h-12 min-h-12">
                    &larr; Back to Regions
                </Link>
            </div>

            {/* Dynamic Serif Heading */}
            <h1 className="text-4xl md:text-5xl tracking-tight font-serif font-bold text-[#1B4332] text-center mb-10 pb-4">
                {searchQuery ? <span className="capitalize">{searchQuery}</span> : "All"} Stores & Offers
            </h1>

            {/* Filters Section */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center mb-6">
                {/* Search Input */}
                <div className="relative w-full sm:w-64">
                    <label className="input input-bordered flex items-center gap-2 bg-white rounded-full w-full shadow-sm border-none focus-within:outline-none focus-within:ring-2 focus-within:ring-[#EAF3EC]">
                        <Search className="h-5 w-5 text-gray-400" />
                        <input
                            type="text"
                            className="grow text-[#1B4332] placeholder-gray-400 focus:outline-none"
                            placeholder="Search shops..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </label>
                </div>

                {/* District Select */}
                <select
                    className="select select-bordered w-full sm:w-[180px] rounded-full bg-white shadow-sm border-none text-[#1B4332] font-medium focus:outline-none focus:ring-2 focus:ring-[#EAF3EC]"
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                >
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                </select>

                {/* Shop Type Select */}
                <select
                    className="select select-bordered w-full sm:w-[150px] rounded-full bg-white shadow-sm border-none text-[#1B4332] font-medium focus:outline-none focus:ring-2 focus:ring-[#EAF3EC]"
                    value={selectedType}
                    onChange={(e) => setSelectedType(e.target.value)}
                >
                    <option value="All">All Types</option>
                    <option value="Supermarket">Supermarket</option>
                    <option value="Hypermarket">Hypermarket</option>
                </select>

                {/* Location Button */}
                <button
                    className={`btn rounded-full border-none shadow-sm px-6 ${sortBy === "closest" ? "bg-[#1B4332] text-white hover:bg-[#2d6a4f]" : "bg-white text-[#1B4332] hover:bg-gray-50"}`}
                    onClick={handleUseLocation}
                >
                    <MapPin className={`h-4 w-4 ${sortBy === "closest" ? "text-white" : "text-red-500"}`} />
                    {userLocation ? "Near Me" : "Locate Me"}
                </button>
            </div>

            {/* Favorites Toggle */}
            {user && (
                <div className="flex items-center justify-center space-x-3 pb-8 border-b border-gray-100 mb-8">
                    <input
                        type="checkbox"
                        className="toggle toggle-success bg-white hover:bg-white"
                        checked={favoritesOnly}
                        onChange={(e) => setFavoritesOnly(e.target.checked)}
                        id="favorites-mode"
                    />
                    <Label htmlFor="favorites-mode" className="text-sm font-medium text-[#1B4332] cursor-pointer">
                        Only show Favorite Shops
                    </Label>
                </div>
            )}

            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
                </div>
            ) : filteredShops.length === 0 ? (
                <div className="text-center py-20">
                    <h3 className="text-lg font-semibold">No shops found</h3>
                    <p className="text-muted-foreground">Try adjusting your search terms.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-12">
                    {filteredShops.map(shop => (
                        <ShopCard key={shop.id} shop={shop} />
                    ))}
                </div>
            )}
        </div>
    );
}

export default function ShopsPage() {
    return (
        <Suspense fallback={<div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" /></div>}>
            <ShopsContent />
        </Suspense>
    );
}
