"use client";

import { Suspense, useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, orderBy, getDocs } from "firebase/firestore";
import { Deal } from "@/types";
import { DealCard } from "@/components/deal-card";
import { useAuth } from "@/components/auth-provider";
import { Label } from "@/components/ui/label";
import { MapPin, Search, Loader2 } from "lucide-react";
import * as geofire from "geofire-common";
import { useSearchParams } from "next/navigation";

function DealsContent() {
  const searchParams = useSearchParams();
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Initialize district from URL if available, else "All"
  const [selectedDistrict, setSelectedDistrict] = useState<string>(
    searchParams.get("district") || "All"
  );
  const [selectedType, setSelectedType] = useState<string>("All");
  const [shopTypes, setShopTypes] = useState<Record<string, string>>({});
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [sortBy, setSortBy] = useState<"newest" | "closest">("newest");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const { user, userProfile } = useAuth();

  // Load all deals initially (for MVP scale this is fine)
  // For production, we'd use pagination or geo-queries
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        // Fetch Deals
        const dealsQ = query(collection(db, "deals"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(dealsQ);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Deal));

        // Fetch Shops to build a type map
        const shopsQ = query(collection(db, "shops"));
        const shopsSnap = await getDocs(shopsQ);
        const typesMap: Record<string, string> = {};
        shopsSnap.docs.forEach(doc => {
          typesMap[doc.id] = doc.data().type;
        });

        setShopTypes(typesMap);
        setDeals(data);
      } catch (error) {
        console.error("Error fetching data", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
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
        // Do NOT reset district filter so we respect both filters.
        // If sorting by closest, we just order the filtered district list or "All".
      },
      () => {
        alert("Unable to retrieve your location");
      }
    );
  };

  // Filter and Sort Logic
  const filteredDeals = deals.filter(deal => {
    // 1. Text Search (Title or Tags)
    const matchesSearch =
      deal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      deal.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));

    // 2. District Filter
    // If filtering by closest, we might ignore district, BUT user requirement says "District is hard filter, Distance overrides"
    // Wait, "Distance overrides" usually means if I sort by distance, I might see deals from neighboring districts if they are close.
    // So let's say: If sortBy is 'newest', respect district. If 'closest', ignore district (or show all).
    // Let's stick to explicit filter. If user selects a district, show only that district.
    const matchesDistrict = selectedDistrict === "All" || deal.shopDistrict === selectedDistrict;

    // 3. Time Filter (Valid timeframe)
    const now = new Date();
    let isTimeValid = true;
    if (deal.startDate && deal.startDate.toDate() > now) {
      isTimeValid = false;
    }
    if (deal.endDate && deal.endDate.toDate() < now) {
      isTimeValid = false;
    }

    // 4. Favorites Only Filter
    const matchesFavorites = !favoritesOnly || (userProfile?.favoriteShopIds && userProfile.favoriteShopIds.includes(deal.shopId));

    // 5. Shop Type Filter
    const dealShopType = shopTypes[deal.shopId] || "";
    const matchesType = selectedType === "All" || dealShopType.toLowerCase() === selectedType.toLowerCase();

    return matchesSearch && matchesDistrict && isTimeValid && matchesFavorites && matchesType;
  }).map(deal => {
    // Calculate distance if user location is known
    let distance = undefined;
    if (userLocation && deal.shopLocation) {
      distance = geofire.distanceBetween(
        [userLocation.lat, userLocation.lng],
        [deal.shopLocation.latitude, deal.shopLocation.longitude]
      );
    }
    return { ...deal, distance };
  }).sort((a, b) => {
    if (sortBy === "closest" && a.distance !== undefined && b.distance !== undefined) {
      return a.distance - b.distance;
    }
    // Default: Newest first (already sorted by query, but good to ensure)
    // Since we modified the array with map, the order is preserved from the query (desc createdAt) 
    // unless we sort by distance.
    return 0;
  });

  const districts = [
    "All", "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam",
    "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", "Kozhikode",
    "Wayanad", "Kannur", "Kasaragod"
  ];

  return (
    <div className="container py-8 space-y-8">
      {/* Hero / Filter Section */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center justify-between">
        <div className="space-y-1">
          <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-[#1B4332]">DestinDeals</h1>
          <p className="text-xl text-[#1B4332]/70 font-medium pb-2">Find the best offers near you.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Input (daisyUI style) */}
          <div className="relative w-full sm:w-64">
            <label className="input input-bordered flex items-center gap-2 bg-white rounded-full w-full shadow-sm border-none focus-within:outline-none focus-within:ring-2 focus-within:ring-[#EAF3EC]">
              <Search className="h-5 w-5 text-gray-400" />
              <input
                type="text"
                className="grow text-[#1B4332] placeholder-gray-400 focus:outline-none"
                placeholder="Search deals, items..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </label>
          </div>

          {/* District Select (daisyUI style) */}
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
      </div>

      {/* Favorites Toggle */}
      {user && (
        <div className="flex items-center space-x-3 pb-4 border-b border-gray-100">
          <input
            type="checkbox"
            className="toggle toggle-success bg-white hover:bg-white"
            checked={favoritesOnly}
            onChange={(e) => setFavoritesOnly(e.target.checked)}
            id="favorites-mode"
          />
          <Label htmlFor="favorites-mode" className="text-sm font-medium text-[#1B4332] cursor-pointer">
            Only show deals from Favorite Shops
          </Label>
        </div>
      )}

      {/* Deals Grid */}
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
        </div>
      ) : filteredDeals.length === 0 ? (
        <div className="text-center py-20">
          <h3 className="text-lg font-semibold">No deals found</h3>
          <p className="text-muted-foreground">Try adjusting your filters or location.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
          {filteredDeals.map(deal => {
            // Count how many active deals belong to this deal's shop
            const activeDealsCount = filteredDeals.filter(d => d.shopId === deal.shopId).length;

            return (
              <DealCard key={deal.id} deal={deal} distance={deal.distance} activeDealsCount={activeDealsCount} />
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function DealsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" /></div>}>
      <DealsContent />
    </Suspense>
  );
}
