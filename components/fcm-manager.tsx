"use client";

import { useEffect } from "react";
import { app, db } from "@/lib/firebase";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { useAuth } from "@/components/auth-provider";
import { doc, updateDoc, arrayUnion } from "firebase/firestore";

export function FCMManager() {
    const { user, userProfile } = useAuth();

    useEffect(() => {
        if (!user || typeof window === "undefined" || !("serviceWorker" in navigator)) {
            return;
        }

        async function registerPush() {
            try {
                // Determine if we already have permission
                const permission = await Notification.requestPermission();
                if (permission !== "granted") {
                    console.log("Notification permission denied");
                    return;
                }

                // Initialize Messaging
                const messaging = getMessaging(app);

                // Build Service Worker URL with injected config
                // Service Workers cannot access process.env, so we pass it safely via query params
                const params = new URLSearchParams({
                    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
                    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
                    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
                    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
                });

                const swUrl = `/firebase-messaging-sw.js?${params.toString()}`;

                const registration = await navigator.serviceWorker.register(swUrl);

                const currentToken = await getToken(messaging, {
                    vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
                    serviceWorkerRegistration: registration
                });

                if (currentToken) {
                    // Check if token already exists in user profile
                    const existingTokens = userProfile?.fcmTokens || [];
                    if (!existingTokens.includes(currentToken)) {
                        // Store the token in the user's document
                        const userRef = doc(db, "users", user!.uid);
                        await updateDoc(userRef, {
                            fcmTokens: arrayUnion(currentToken)
                        });
                        console.log("FCM Token saved to user profile!");
                    }
                } else {
                    console.log("No registration token available.");
                }

                // Handle foreground messages optionally
                onMessage(messaging, (payload) => {
                    console.log("Received foreground message ", payload);
                    // Could trigger a toast notification here
                });

            } catch (error) {
                console.error("An error occurred while retrieving token. ", error);
            }
        }

        registerPush();
    }, [user, userProfile]);

    return null; // This is a background component
}
