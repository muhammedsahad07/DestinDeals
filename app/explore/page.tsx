"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs } from "firebase/firestore";
import Link from "next/link";
import { MapPin, Navigation, Loader2 } from "lucide-react";
import { DistrictDoodle } from "@/components/district-doodle";
const colors = ["#F28B82", "#FBB666", "#FAD02E", "#A8D5BA", "#81D4FA", "#9FA8DA", "#B39DDB", "#CE93D8", "#F48FB1", "#FFAB91", "#FFCC80", "#BCAAA4", "#E6EE9C", "#C5E1A5"];
const getColor = (dist: string) => colors[dist.length % colors.length];

export default function ExplorePage() {
    const [districtCounts, setDistrictCounts] = useState<Record<string, number>>({});
    const [loading, setLoading] = useState(true);

    const districts = [
        "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam",
        "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", "Kozhikode",
        "Wayanad", "Kannur", "Kasaragod"
    ];

    useEffect(() => {
        async function fetchShopCounts() {
            setLoading(true);
            try {
                // Fetch all approved shops to aggregate counts per district
                const q = query(collection(db, "shops"), where("status", "==", "approved"));
                const querySnapshot = await getDocs(q);

                const counts: Record<string, number> = {};
                districts.forEach(d => counts[d] = 0);

                querySnapshot.docs.forEach(doc => {
                    const data = doc.data();
                    if (data.district && counts[data.district] !== undefined) {
                        counts[data.district]++;
                    }
                });

                setDistrictCounts(counts);
            } catch (error) {
                console.error("Error fetching shop counts", error);
            } finally {
                setLoading(false);
            }
        }

        fetchShopCounts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    const alwaysVisible = ["Kozhikode", "Ernakulam", "Kannur"];
    const sortedDistricts = [...districts]
        .filter(district => (districtCounts[district] || 0) > 0 || alwaysVisible.includes(district))
        .sort((a, b) => (districtCounts[b] || 0) - (districtCounts[a] || 0));
    return (
        <div className="container py-8 space-y-8 max-w-7xl mx-auto">
            <div className="space-y-4 text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-serif font-bold tracking-tight text-[#1B4332]">Explore Kerala</h1>
                <p className="text-xl text-[#1B4332]/70 max-w-2xl mx-auto font-medium">
                    Find the best deals organized by district. Discover savings near you.
                </p>
            </div>

            {loading ? (
                <div className="flex h-40 items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
                </div>
            ) : (
                <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-6">
                    {sortedDistricts.map(district => (
                        <Link key={district} href={`/deals?district=${encodeURIComponent(district)}`}>
                            <div
                                className="card shadow-sm hover:shadow-md transition-shadow cursor-pointer h-full group relative overflow-hidden flex-1 rounded-2xl border-none"
                                style={{ backgroundColor: `${getColor(district)}15` }}
                            >
                                <div className="card-body p-4 sm:p-6 relative z-10 flex flex-col justify-between h-full">
                                    {/* Background Doodle */}
                                    <div className="absolute -bottom-2 -right-2 sm:-bottom-4 sm:-right-4 w-24 h-24 sm:w-32 sm:h-32 opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all duration-500 pointer-events-none z-0">
                                        <DistrictDoodle district={district} className="w-full h-full" />
                                    </div>

                                    <div className="space-y-1 sm:space-y-2 relative z-10">
                                        <div className="flex items-center gap-2 sm:gap-3 mb-1 sm:mb-2">
                                            <h2 className="card-title font-serif text-lg sm:text-2xl text-[#1B4332] truncate">{district}</h2>
                                        </div>
                                        <p className="text-xs sm:text-sm text-gray-500 font-medium truncate">Kerala, India</p>
                                    </div>

                                    <div className="flex items-center justify-between mt-4 sm:mt-6">
                                        <span className="badge border-none bg-[#EAF3EC] text-[#1B4332] px-2 py-2 sm:px-3 sm:py-3 font-medium rounded-full text-[10px] sm:text-xs">
                                            <span className="hidden sm:inline">{districtCounts[district] || 0} active shops</span>
                                            <span className="sm:hidden">{districtCounts[district] || 0} shops</span>
                                        </span>
                                        <Navigation className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 group-hover:text-[#1B4332] group-hover:translate-x-1 transition-all flex-shrink-0" />
                                    </div>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
