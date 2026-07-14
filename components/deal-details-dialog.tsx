"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Deal } from "@/types";
import { Badge } from "@/components/ui/badge";
import { MapPin, Store, Calendar, Tag, X, ChevronLeft, ChevronRight } from "lucide-react";
import { DialogClose } from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import { doc, increment, updateDoc } from "firebase/firestore";

interface DealDetailsDialogProps {
    deal: Deal | null;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    distance?: number;
}

export function DealDetailsDialog({ deal, open, onOpenChange, distance }: DealDetailsDialogProps) {
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    useEffect(() => {
        setCurrentImageIndex(0);
    }, [deal]);

    useEffect(() => {
        if (open && deal) {
            // Increment view count
            const incrementViews = async () => {
                try {
                    const dealRef = doc(db, "deals", deal.id);
                    await updateDoc(dealRef, {
                        views: increment(1)
                    });
                } catch (error) {
                    console.error("Error incrementing view count", error);
                }
            };
            incrementViews();
        }
    }, [open, deal]);

    if (!deal) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent showCloseButton={false} className="!w-screen !h-[100dvh] !max-w-[100vw] !max-h-[100dvh] !m-0 !p-0 gap-0 !rounded-none !border-none sm:!w-[95vw] sm:!h-auto sm:!max-w-4xl sm:!max-h-[95vh] sm:!rounded-2xl overflow-y-auto overflow-x-hidden md:grid md:grid-cols-[1fr_350px]">

                {/* Custom Highly Visible Close Button */}
                <DialogClose className="absolute top-4 right-4 z-50 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full backdrop-blur-md transition-all">
                    <X className="h-6 w-6" />
                    <span className="sr-only">Close</span>
                </DialogClose>

                <div className="w-full bg-black/5 relative flex items-center justify-center min-h-[50vh] md:min-h-full overflow-hidden group">
                    {(() => {
                        const hasImages = deal.images && deal.images.length > 1;
                        return (
                            <>
                                {/* Preload and mount all images so they are instantaneous */}
                                {hasImages ? (
                                    deal.images!.map((src, idx) => (
                                        <img
                                            key={idx}
                                            src={src}
                                            alt={`${deal.title} - page ${idx + 1}`}
                                            style={{ display: idx === currentImageIndex ? 'block' : 'none' }}
                                            className="object-contain w-full h-full max-h-[80vh] md:max-h-[95vh]"
                                        />
                                    ))
                                ) : (
                                    <img
                                        src={deal.imageUrl}
                                        alt={deal.title}
                                        className="object-contain w-full h-full max-h-[80vh] md:max-h-[95vh]"
                                    />
                                )}

                                {hasImages && (
                                    <>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setCurrentImageIndex((prev) => (prev > 0 ? prev - 1 : deal.images!.length - 1)); }}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                        >
                                            <ChevronLeft className="h-6 w-6" />
                                        </button>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); setCurrentImageIndex((prev) => (prev < deal.images!.length - 1 ? prev + 1 : 0)); }}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                        >
                                            <ChevronRight className="h-6 w-6" />
                                        </button>

                                        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/30 px-3 py-1.5 rounded-full">
                                            {deal.images!.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    onClick={(e) => { e.stopPropagation(); setCurrentImageIndex(idx); }}
                                                    className={`w-2 h-2 rounded-full transition-all ${idx === currentImageIndex ? "bg-white scale-125" : "bg-white/50"}`}
                                                    aria-label={`Go to slide ${idx + 1}`}
                                                />
                                            ))}
                                        </div>
                                    </>
                                )}
                            </>
                        );
                    })()}

                    {distance !== undefined && (
                        <div className="absolute top-4 right-4 bg-black/70 text-white text-sm px-3 py-1.5 rounded-full backdrop-blur-sm shadow-sm font-medium z-10">
                            {distance.toFixed(1)} km away
                        </div>
                    )}
                </div>

                <div className="bg-white p-6 md:p-8 space-y-6 md:border-l border-gray-100 flex flex-col justify-start h-full">
                    <div>
                        <DialogHeader className="text-left">
                            <DialogTitle className="text-2xl md:text-3xl font-serif text-[#1B4332] leading-tight">{deal.title}</DialogTitle>
                            <DialogDescription className="hidden">Deal Details</DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="space-y-4 text-sm bg-[#EAF3EC]/30 p-4 rounded-xl border border-[#EAF3EC]">
                        <div className="flex items-center gap-3">
                            <Store className="h-5 w-5 text-[#1B4332]" />
                            <span className="font-semibold text-base text-gray-800">{deal.shopName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-muted-foreground" />
                            <span>{deal.shopDistrict}</span>
                        </div>
                        {deal.endDate && (
                            <div className="flex items-center gap-2 text-yellow-600 font-medium">
                                <Calendar className="h-4 w-4" />
                                <span>Valid till {deal.endDate.toDate().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {deal.tags.map(tag => (
                            <Badge key={tag} variant="secondary">
                                <Tag className="h-3 w-3 mr-1" />
                                {tag}
                            </Badge>
                        ))}
                    </div>

                    {/* In a real app, maybe a map or 'Get Directions' button here */}
                </div>
            </DialogContent>
        </Dialog>
    );
}
