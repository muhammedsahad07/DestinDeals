"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, X } from "lucide-react";
import Image from "next/image";

interface ImageUploadProps {
    value?: string;
    onChange: (url: string) => void;
    folder?: string; // Kept for compatibility but unused with imgcdn guest upload
    label?: string;
}

export function ImageUpload({ value, onChange, label }: ImageUploadProps) {
    const [loading, setLoading] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);

            // Upload to our local proxy API route
            const response = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            const data = await response.json();

            if (response.ok && data.status_code === 200) {
                // imgcdn.dev returns the image URL in data.image.url
                onChange(data.image.url);
            } else {
                console.error("Upload failed", data);
                alert("Image upload failed: " + (data.error || data.error?.message || "Unknown error"));
            }

        } catch (error) {
            console.error("Upload failed", error);
            alert("Image upload failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleRemove = () => {
        onChange("");
    };

    return (
        <div className="flex flex-col gap-2">
            {label && <Label>{label}</Label>}

            {!value ? (
                <div className="flex items-center gap-2">
                    <Input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={loading}
                        className="cursor-pointer"
                    />
                    {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                </div>
            ) : (
                <div className="relative w-full max-w-xs aspect-video rounded-md overflow-hidden border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={value}
                        alt="Uploaded image"
                        className="object-cover w-full h-full"
                    />
                    <Button
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6"
                        onClick={handleRemove}
                    >
                        <X className="h-3 w-3" />
                    </Button>
                </div>
            )}
        </div>
    );
}
