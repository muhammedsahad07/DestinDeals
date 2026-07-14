import { NextRequest, NextResponse } from "next/server";
import { adminDb, adminMessaging } from "@/lib/firebase-admin";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { shopId, shopName, dealTitle } = body;

        if (!shopId || !shopName || !dealTitle) {
            return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
        }

        // Find users who have favorited this shop
        // We need to query the 'users' collection where 'favoriteShopIds' array contains 'shopId'
        const usersSnapshot = await adminDb
            .collection("users")
            .where("favoriteShopIds", "array-contains", shopId)
            .get();

        if (usersSnapshot.empty) {
            return NextResponse.json({ message: "No users follow this shop. No notifications sent." }, { status: 200 });
        }

        // Collect all FCM tokens
        const tokens: string[] = [];
        usersSnapshot.forEach((doc) => {
            const userData = doc.data();
            if (userData.fcmTokens && Array.isArray(userData.fcmTokens)) {
                tokens.push(...userData.fcmTokens);
            }
        });

        if (tokens.length === 0) {
            return NextResponse.json({ message: "Followers found, but none have registered for push notifications." }, { status: 200 });
        }

        // Build the message payload
        const messagePayload = {
            notification: {
                title: `New Deal at ${shopName}!`,
                body: dealTitle,
            },
            data: {
                url: `/shops/${shopId}`,
                shopId: shopId,
            },
            tokens: tokens,
        };

        // Send multicast message
        const response = await adminMessaging.sendEachForMulticast(messagePayload);

        // Optional: Keep track of failed tokens and remove them from the database
        // if (response.failureCount > 0) {
        //     const failedTokens: string[] = [];
        //     response.responses.forEach((resp, idx) => {
        //         if (!resp.success) {
        //             failedTokens.push(tokens[idx]);
        //             console.error("Failed token:", tokens[idx], resp.error);
        //         }
        //     });
        //     // Logic to remove failed tokens from user docs would go here
        // }

        return NextResponse.json({
            success: true,
            message: `Sent notifications to ${response.successCount} devices.`
        }, { status: 200 });

    } catch (error) {
        console.error("Error sending notification:", error);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
