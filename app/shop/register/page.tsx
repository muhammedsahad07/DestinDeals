"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { LocationPicker } from "@/components/location-picker";
import { ImageUpload } from "@/components/image-upload";
import { db } from "@/lib/firebase";
import { collection, addDoc, serverTimestamp, GeoPoint, query, where, getDocs } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Store } from "lucide-react";
import { ShopType } from "@/types";
import * as geofire from "geofire-common";

export default function ShopRegistrationPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [hasShop, setHasShop] = useState<boolean | null>(null);

    const [formData, setFormData] = useState({
        name: "",
        type: "supermarket" as ShopType,
        district: "Ernakulam",
        address: "",
        logoUrl: "",
        coverImageUrl: "",
        location: { latitude: 9.9312, longitude: 76.2673 }, // Default to Kochi
    });

    const districts = [
        "Thiruvananthapuram", "Kollam", "Pathanamthitta", "Alappuzha", "Kottayam",
        "Idukki", "Ernakulam", "Thrissur", "Palakkad", "Malappuram", "Kozhikode",
        "Wayanad", "Kannur", "Kasaragod"
    ];

    useEffect(() => {
        if (!user) return;

        const checkExistingShop = async () => {
            const q = query(collection(db, "shops"), where("ownerId", "==", user.uid));
            const snapshot = await getDocs(q);
            setHasShop(!snapshot.empty);
        };

        checkExistingShop();
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;

        setLoading(true);
        try {
            // Double-check validation before write
            const q = query(collection(db, "shops"), where("ownerId", "==", user.uid));
            const snapshot = await getDocs(q);
            if (!snapshot.empty) {
                alert("You already have a registered shop.");
                setLoading(false);
                return;
            }

            const hash = geofire.geohashForLocation([formData.location.latitude, formData.location.longitude]);

            await addDoc(collection(db, "shops"), {
                ownerId: user.uid,
                name: formData.name,
                type: formData.type,
                district: formData.district,
                address: formData.address,
                location: new GeoPoint(formData.location.latitude, formData.location.longitude),
                geoHash: hash,
                logoUrl: formData.logoUrl || null,
                coverImageUrl: formData.coverImageUrl || null,
                status: "pending",
                createdAt: serverTimestamp(),
            });

            // Update user profile to indicate they have a pending shop application
            // This part could be a cloud function, but for MVP we do it here or just rely on query

            router.push("/dashboard/shop?pending=true");
        } catch (error) {
            console.error("Error creating shop", error);
            alert("Failed to submit application. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (!user) {
        return (
            <div className="container flex items-center justify-center min-h-[80vh]">
                <Card>
                    <CardHeader>
                        <CardTitle>Sign In Required</CardTitle>
                        <CardDescription>You must be signed in to apply as a shop.</CardDescription>
                    </CardHeader>
                </Card>
            </div>
        );
    }

    if (hasShop === null) {
        return (
            <div className="flex h-[80vh] items-center justify-center bg-background text-[#1B4332]">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    if (hasShop) {
        return (
            <div className="container flex items-center justify-center min-h-[80vh]">
                <Card className="max-w-md w-full border-[#EAF3EC] shadow-sm">
                    <CardHeader className="text-center">
                        <div className="mx-auto w-16 h-16 bg-[#EAF3EC] text-[#1B4332] rounded-full flex items-center justify-center mb-4">
                            <Store className="h-8 w-8" />
                        </div>
                        <CardTitle className="text-2xl font-serif text-[#1B4332]">Shop Already Exists</CardTitle>
                        <CardDescription className="text-[#1B4332]/70 text-base">
                            Each user account is limited to one registered shop. You already have a shop application on file.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter className="flex justify-center pb-8">
                        <Link href="/dashboard/shop">
                            <Button className="bg-[#1B4332] hover:bg-[#2D6A4F] text-white rounded-full px-8">
                                Go to Shop Dashboard
                            </Button>
                        </Link>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    return (
        <div className="container max-w-2xl py-10">
            <Card>
                <CardHeader>
                    <CardTitle>Register Your Shop</CardTitle>
                    <CardDescription>
                        Join our platform to reach more customers. Application subject to approval.
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="name">Shop Name</Label>
                            <Input
                                id="name"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="type">Shop Type</Label>
                                <Select
                                    value={formData.type}
                                    onValueChange={(value) => setFormData({ ...formData, type: value as ShopType })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select type" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="supermarket">Supermarket</SelectItem>
                                        <SelectItem value="hypermarket">Hypermarket</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="district">District</Label>
                                <Select
                                    value={formData.district}
                                    onValueChange={(value) => setFormData({ ...formData, district: value })}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select District" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {districts.map((d) => (
                                            <SelectItem key={d} value={d}>{d}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Full Address</Label>
                            <Textarea
                                id="address"
                                required
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Shop Location (Click on map to pin)</Label>
                            <LocationPicker
                                value={formData.location}
                                onChange={(loc) => setFormData({ ...formData, location: loc })}
                            />
                            <p className="text-xs text-muted-foreground">
                                Selected: {formData.location.latitude.toFixed(4)}, {formData.location.longitude.toFixed(4)}
                            </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <ImageUpload
                                label="Shop Logo"
                                value={formData.logoUrl}
                                onChange={(url) => setFormData({ ...formData, logoUrl: url })}
                                folder="shop-logos"
                            />
                            <ImageUpload
                                label="Cover Image"
                                value={formData.coverImageUrl}
                                onChange={(url) => setFormData({ ...formData, coverImageUrl: url })}
                                folder="shop-covers"
                            />
                        </div>

                    </CardContent>
                    <CardFooter>
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Submit Application
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
}
