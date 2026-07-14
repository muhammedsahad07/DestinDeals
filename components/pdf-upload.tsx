"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, X, FileText } from "lucide-react";
import { pdfToImg } from "pdftoimg-js/browser";

interface PdfUploadProps {
    images: string[];
    onChange: (urls: string[]) => void;
    label?: string;
}

export function PdfUpload({ images, onChange, label }: PdfUploadProps) {
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);

    // Convert base64 Data URL to Blob using native fetch
    const dataURLtoBlob = async (dataurl: string) => {
        const res = await fetch(dataurl);
        return await res.blob();
    };

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setLoading(true);
        setProgress(null);
        try {
            // 1. Convert PDF to array of base64 images
            const imagesBase64 = await pdfToImg(URL.createObjectURL(file), {
                scale: 1, // lowered scale to reduce payload sizes and memory consumption
            });

            const uploadedUrls: string[] = [];
            const total = imagesBase64.length;
            setProgress({ current: 0, total });

            // Helper for sleeping
            const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

            // 2. Upload each image sequentially with a delay to avoid overwhelming the API / triggering rate limits
            for (let i = 0; i < total; i++) {
                // Add a delay between uploads (except the first one) to prevent CDN rate-limiting/Cloudflare blocks
                if (i > 0) {
                    await sleep(2500); // 2.5 second delay
                }

                const imgBase64 = imagesBase64[i];
                const blob = await dataURLtoBlob(imgBase64);
                
                let success = false;
                let attempts = 0;
                let uploadedUrl = "";

                while (!success && attempts < 3) {
                    try {
                        const formData = new FormData();
                        formData.append("file", blob, `page-${i + 1}.png`);

                        const response = await fetch("/api/upload", {
                            method: "POST",
                            body: formData,
                        });

                        const data = await response.json();

                        if (response.ok && data.status_code === 200) {
                            uploadedUrl = data.image.url;
                            success = true;
                        } else {
                            throw new Error(data.error || data.error?.message || "Unknown API Error");
                        }
                    } catch (error) {
                        attempts++;
                        console.warn(`Upload failed for page ${i + 1}, attempt ${attempts}`, error);
                        if (attempts >= 3) {
                            throw error; // give up
                        }
                        // wait an exponentially longer time before retrying
                        await sleep(2000 * attempts);
                    }
                }

                uploadedUrls.push(uploadedUrl);
                setProgress({ current: i + 1, total });
            }

            // 3. Pass URLs back
            onChange([...images, ...uploadedUrls]);

        } catch (error) {
            console.error("PDF upload failed", error);
            alert("PDF upload and conversion failed. Please try again.");
        } finally {
            setLoading(false);
            setProgress(null);
        }
    };

    const handleRemove = (indexToRemove: number) => {
        onChange(images.filter((_, i) => i !== indexToRemove));
    };

    return (
        <div className="flex flex-col gap-4">
            {label && <Label>{label}</Label>}

            <div className="flex items-center gap-2">
                <Input
                    id="pdf-upload"
                    type="file"
                    accept="application/pdf"
                    onChange={handleFileChange}
                    disabled={loading}
                    className="cursor-pointer"
                />
                {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" />}
                {progress && (
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                        Processing {progress.current} / {progress.total}
                    </span>
                )}
            </div>

            {images.length > 0 && (
                <div className="flex flex-wrap gap-4 mt-2 border rounded-md p-4 bg-gray-50/50">
                    {images.map((url, i) => (
                        <div key={i} className="relative w-24 h-32 rounded-md overflow-hidden bg-white shadow-sm ring-1 ring-gray-200">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={url}
                                alt={`Page ${i + 1}`}
                                className="object-cover w-full h-full"
                            />
                            <div className="absolute top-0 left-0 bg-black/50 text-white text-[10px] px-1.5 py-0.5 rounded-br-md">
                                {i + 1}
                            </div>
                            <Button
                                variant="destructive"
                                size="icon"
                                className="absolute top-1 right-1 h-5 w-5 rounded-full"
                                onClick={() => handleRemove(i)}
                            >
                                <X className="h-3 w-3" />
                            </Button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
