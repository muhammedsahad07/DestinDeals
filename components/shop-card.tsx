import Link from "next/link";
import { MapPin, Heart } from "lucide-react";
import { Shop } from "@/types";
import { useAuth } from "@/components/auth-provider";

interface ShopCardProps {
    shop: Shop;
}

export function ShopCard({ shop }: ShopCardProps) {
    const { user, userProfile, toggleFavorite } = useAuth();
    const isFavorite = userProfile?.favoriteShopIds?.includes(shop.id);

    const handleFavoriteClick = (e: React.MouseEvent) => {
        e.preventDefault(); // Prevent navigating to shop details
        e.stopPropagation();
        toggleFavorite(shop.id);
    };

    return (
        <Link href={`/shops/${shop.id}`} className="block relative group">
            <div className="card bg-white shadow-sm hover:shadow-md transition-shadow rounded-2xl w-full">
                <div className="card-body p-6 gap-3">
                    {/* Header: Title and Favorite */}
                    <div className="flex justify-between items-start gap-4">
                        <h2 className="card-title font-serif text-2xl text-[#1B4332] line-clamp-1">
                            {shop.name}
                        </h2>
                        {user && (
                            <button
                                onClick={handleFavoriteClick}
                                className="btn btn-ghost btn-circle btn-sm -mr-3 -mt-3"
                            >
                                <Heart className={`h-5 w-5 ${isFavorite ? "fill-red-500 text-red-500" : "text-gray-400 hover:text-red-500"}`} />
                            </button>
                        )}
                    </div>

                    {/* Location (Red Pin + text) */}
                    <div className="flex items-center gap-2 text-gray-500 text-sm mt-1">
                        <MapPin className="h-4 w-4 text-red-500" />
                        <span>{shop.district}</span>
                    </div>

                    {/* Type Badge */}
                    <div className="mt-3 font-sans">
                        <span className="badge border-none bg-[#EAF3EC] text-[#1B4332] px-4 py-3 font-medium rounded-full text-xs capitalize">
                            {shop.type}
                        </span>
                    </div>
                </div>
            </div>
        </Link>
    );
}
