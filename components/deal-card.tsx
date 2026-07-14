import { useState } from "react";
import Link from "next/link";
import { Deal } from "@/types";
import { DealDetailsDialog } from "@/components/deal-details-dialog";
import { Store, MapPin, Calendar } from "lucide-react";

interface DealCardProps {
    deal: Deal;
    distance?: number;
    activeDealsCount?: number;
}

export function DealCard({ deal, distance, activeDealsCount }: DealCardProps) {
    const [showDetails, setShowDetails] = useState(false);

    return (
        <>
            <div
                className="card bg-white shadow-sm hover:shadow-md transition-shadow rounded-2xl w-full cursor-pointer overflow-hidden group"
                onClick={() => setShowDetails(true)}
            >
                {/* Image Section */}
                <figure className="relative aspect-[210/297] w-full bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={deal.imageUrl}
                        alt={deal.title}
                        className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                    {distance !== undefined && (
                        <div className="absolute top-3 right-3 bg-black/70 text-white text-xs px-3 py-1 rounded-full backdrop-blur-sm font-medium">
                            {distance.toFixed(1)} km away
                        </div>
                    )}
                </figure>

                <div className="card-body p-3.5 sm:p-6 gap-2 sm:gap-3">
                    {/* Title */}
                    <h3 className="card-title font-serif text-lg sm:text-2xl text-[#1B4332] leading-tight line-clamp-2">
                        {deal.title}
                    </h3>

                    {/* Shop details */}
                    <div className="flex flex-col gap-1 mt-1">
                        <div className="flex items-start sm:items-center flex-col sm:flex-row flex-wrap text-xs sm:text-sm text-gray-500 gap-1 sm:gap-1.5">
                            <div className="flex items-center gap-1.5 w-full sm:w-auto overflow-hidden">
                                <Store className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400 shrink-0" />
                                <Link
                                    href={`/shops/${deal.shopId}`}
                                    className="hover:text-[#1B4332] transition-colors hover:underline font-medium break-words truncate"
                                    onClick={(e) => e.stopPropagation()}
                                >
                                    {deal.shopName}
                                </Link>
                                {activeDealsCount !== undefined && activeDealsCount > 0 && (
                                    <span className="text-[10px] sm:text-xs text-green-600 font-medium whitespace-nowrap">
                                        (+{activeDealsCount} {activeDealsCount === 1 ? 'deal' : 'deals'})
                                    </span>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center text-[10px] sm:text-xs text-gray-500 gap-1.5">
                            <MapPin className="h-3 w-3 sm:h-4 sm:w-4 text-red-500 shrink-0" />
                            <span className="truncate">{deal.shopDistrict}</span>
                        </div>
                        {deal.endDate && (
                            <div className="flex items-center text-[10px] sm:text-xs text-yellow-600 font-medium gap-1.5 mt-0.5">
                                <Calendar className="h-3 w-3 sm:h-3.5 sm:w-3.5 shrink-0" />
                                <span>Till {deal.endDate.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            </div>
                        )}
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-1 sm:gap-2 mt-1 sm:mt-2">
                        {deal.tags.map(tag => (
                            <span key={tag} className="badge border-none bg-[#EAF3EC] text-[#1B4332] font-medium rounded-full text-[10px] sm:text-xs px-2 py-1">
                                {tag}
                            </span>
                        ))}
                    </div>

                    {/* Action Button */}
                    <div className="card-actions justify-end mt-2 sm:mt-4">
                        <button className="btn btn-outline btn-xs sm:btn-sm rounded-full text-[#1B4332] hover:bg-[#1B4332] hover:text-white border-[#1B4332] w-full">
                            View Details
                        </button>
                    </div>
                </div>
            </div>

            <DealDetailsDialog
                deal={deal}
                open={showDetails}
                onOpenChange={setShowDetails}
                distance={distance}
            />
        </>
    );
}
