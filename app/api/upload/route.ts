
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file");

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        // imgcdn.dev API v1 expects 'source' parameter
        const externalFormData = new FormData();
        externalFormData.append("source", file);
        externalFormData.append("format", "json");

        // We might need an API key if the guest upload is restricted, 
        // but based on research, v1 often allows guest uploads. 
        // If it fails, we'll need to ask the user for a key.
        const apiKey = process.env.IMGCDN_API_KEY;
        if (apiKey) {
            externalFormData.append("key", apiKey);
        }

        const response = await fetch("https://imgcdn.dev/api/1/upload", {
            method: "POST",
            body: externalFormData,
            // Note: fetch automatically sets the Content-Type header with boundary for FormData
            headers: {
                // Add User-Agent ensuring we look like a browser or valid client if needed
                "User-Agent": "SupermarketDealsApp/1.0"
            }
        });

        const data = await response.json();

        if (!response.ok) {
            console.error("imgcdn.dev upload failed:", data);
            return NextResponse.json(
                { error: data.error?.message || "Upload to imgcdn.dev failed" },
                { status: response.status }
            );
        }

        return NextResponse.json(data);
    } catch (error) {
        console.error("Internal upload error:", error);
        return NextResponse.json({ error: "Internal server error during upload" }, { status: 500 });
    }
}
