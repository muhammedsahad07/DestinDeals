"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, query, where, getDocs, Timestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { ImageUpload } from "@/components/image-upload";
import { PdfUpload } from "@/components/pdf-upload";
import { Loader2 } from "lucide-react";
import { Shop } from "@/types";

export default function CreateDealPage() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [shop, setShop] = useState<Shop | null>(null);
    const [validationError, setValidationError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        title: "",
        imageUrl: "",
        images: [] as string[],
        tagsInput: "", // Comma separated for now
        startDate: "",
        startTime: "",
        endDate: "",
        endTime: "",
    });

    useEffect(() => {
        if (authLoading) return;
        if (!user) {
            router.push("/");
            return;
        }

        // Verify shop ownership
        async function checkShop() {
            const q = query(collection(db, "shops"), where("ownerId", "==", user!.uid));
            const querySnapshot = await getDocs(q);
            if (!querySnapshot.empty) {
                const shopData = { id: querySnapshot.docs[0].id, ...querySnapshot.docs[0].data() } as Shop;
                if (shopData.status !== "approved") {
                    alert("Your shop is not approved yet.");
                    router.push("/dashboard/shop");
                    return;
                }
                setShop(shopData);
            } else {
                router.push("/shop/register");
            }
        }
        checkShop();
    }, [user, authLoading, router]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setValidationError(null);

        if (!shop || !user) return;

        if (!formData.title.trim()) {
            setValidationError("Deal Title is required.");
            return;
        }

        if (!formData.imageUrl && formData.images.length === 0) {
            setValidationError("Deal Image or PDF is required. Please upload media.");
            return;
        }

        setLoading(true);
        try {
            const tags = formData.tagsInput.split(",").map(t => t.trim()).filter(t => t);

            let startTimestamp = null;
            let endTimestamp = null;

            if (formData.startDate) {
                const time = formData.startTime || "00:00";
                const datetimeStr = `${formData.startDate}T${time}:00+05:30`;
                startTimestamp = Timestamp.fromDate(new Date(datetimeStr));
            }
            if (formData.endDate) {
                const time = formData.endTime || "00:00";
                const datetimeStr = `${formData.endDate}T${time}:00+05:30`;
                endTimestamp = Timestamp.fromDate(new Date(datetimeStr));
            }

            await addDoc(collection(db, "deals"), {
                shopId: shop.id,
                shopName: shop.name,
                shopDistrict: shop.district,
                shopLocation: shop.location, // Denormalized location for sorting
                title: formData.title,
                imageUrl: formData.images.length > 0 ? formData.images[0] : formData.imageUrl,
                images: formData.images.length > 0 ? formData.images : (formData.imageUrl ? [formData.imageUrl] : []),
                tags: tags,
                createdAt: serverTimestamp(),
                ...(startTimestamp && { startDate: startTimestamp }),
                ...(endTimestamp && { endDate: endTimestamp }),
            });

            // Trigger Push Notification
            try {
                await fetch("/api/notifications/new-deal", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        shopId: shop.id,
                        shopName: shop.name,
                        dealTitle: formData.title,
                    }),
                });
            } catch (notifyError) {
                console.error("Failed to trigger push notification", notifyError);
            }

            router.push("/dashboard/shop");
        } catch (error) {
            console.error("Error creating deal", error);
            alert("Failed to post deal.");
        } finally {
            setLoading(false);
        }
    };

    if (!shop) {
        return (
            <div className="flex h-screen items-center justify-center bg-background text-[#1B4332]">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    return (
        <div className="container max-w-2xl py-10 text-[#1B4332]">
            <div className="card bg-white shadow-sm border border-[#EAF3EC]">
                <form onSubmit={handleSubmit}>
                    <div className="card-body">
                        <h2 className="card-title text-3xl font-serif mb-6 border-b border-[#EAF3EC] pb-4">
                            Post New Deal
                        </h2>

                        {validationError && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-lg text-sm mb-4 border border-red-100 flex items-center gap-2">
                                <span className="font-semibold">⚠️ Missing Field:</span> {validationError}
                            </div>
                        )}

                        <div className="space-y-6">
                            <div className="form-control w-full">
                                <label className="label">
                                    <span className="label-text font-semibold text-[#1B4332]/80">Deal Title / Description</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="e.g. 50% off on Fresh Apples"
                                    className="input input-bordered rounded-lg bg-transparent w-full border-[#1B4332]/20 focus:border-[#1B4332] focus:outline-none"
                                    value={formData.title}
                                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>

                            <div className="form-control w-full">
                                <label className="label">
                                    <span className="label-text font-semibold text-[#1B4332]/80">Deal Image or PDF (Required)</span>
                                </label>
                                <div className="p-4 border-2 border-dashed border-[#1B4332]/20 rounded-lg bg-[#EAF3EC]/30 space-y-4">
                                    {formData.images.length === 0 && (
                                        <div className="space-y-2">
                                            <p className="text-sm font-medium text-[#1B4332] opacity-80">Upload a single Image:</p>
                                            <ImageUpload
                                                value={formData.imageUrl}
                                                onChange={(url) => setFormData({ ...formData, imageUrl: url, images: url ? [url] : [] })}
                                                folder="deals"
                                            />
                                        </div>
                                    )}

                                    {!formData.imageUrl && formData.images.length === 0 && (
                                        <div className="divider text-xs text-[#1B4332]/40">OR</div>
                                    )}

                                    {!formData.imageUrl && (
                                        <div className="space-y-2">
                                            <p className="text-sm font-medium text-[#1B4332] opacity-80">Upload a multi-page PDF:</p>
                                            <PdfUpload
                                                images={formData.images}
                                                onChange={(urls) => setFormData({ ...formData, images: urls, imageUrl: urls[0] || "" })}
                                            />
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="form-control w-full">
                                <label className="label">
                                    <span className="label-text font-semibold text-[#1B4332]/80">Tags (Comma separated)</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="vegetables, fruits, electronics"
                                    className="input input-bordered rounded-lg bg-transparent w-full border-[#1B4332]/20 focus:border-[#1B4332] focus:outline-none"
                                    value={formData.tagsInput}
                                    onChange={(e) => setFormData({ ...formData, tagsInput: e.target.value })}
                                />
                            </div>

                            <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="form-control w-full">
                                            <label className="label">
                                                <span className="label-text font-semibold text-[#1B4332]/80">Start Date (Optional)</span>
                                            </label>
                                            <input
                                                type="date"
                                                className="input input-bordered rounded-lg bg-transparent w-full border-[#1B4332]/20 focus:border-[#1B4332] focus:outline-none"
                                                value={formData.startDate}
                                                onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-control w-full">
                                            <label className="label">
                                                <span className="label-text font-semibold text-[#1B4332]/80">Time (IST)</span>
                                            </label>
                                            <input
                                                type="time"
                                                className="input input-bordered rounded-lg bg-transparent w-full border-[#1B4332]/20 focus:border-[#1B4332] focus:outline-none"
                                                value={formData.startTime}
                                                onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="grid grid-cols-2 gap-2">
                                        <div className="form-control w-full">
                                            <label className="label">
                                                <span className="label-text font-semibold text-[#1B4332]/80">End Date (Optional)</span>
                                            </label>
                                            <input
                                                type="date"
                                                className="input input-bordered rounded-lg bg-transparent w-full border-[#1B4332]/20 focus:border-[#1B4332] focus:outline-none"
                                                value={formData.endDate}
                                                onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                            />
                                        </div>
                                        <div className="form-control w-full">
                                            <label className="label">
                                                <span className="label-text font-semibold text-[#1B4332]/80">Time (IST)</span>
                                            </label>
                                            <input
                                                type="time"
                                                className="input input-bordered rounded-lg bg-transparent w-full border-[#1B4332]/20 focus:border-[#1B4332] focus:outline-none"
                                                value={formData.endTime}
                                                onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card-actions justify-end mt-8 border-t border-[#EAF3EC] pt-6">
                            <button
                                type="button"
                                className="btn btn-ghost rounded-full"
                                onClick={() => router.push('/dashboard/shop')}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-full border-none px-8"
                                disabled={loading}
                            >
                                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Publish Deal
                            </button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}
