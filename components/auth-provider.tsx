"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { User, onAuthStateChanged, GoogleAuthProvider, signInWithPopup, signOut } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove, serverTimestamp, Timestamp } from "firebase/firestore";
import { UserProfile, UserRole } from "@/types";

interface AuthContextType {
    user: User | null;
    userProfile: UserProfile | null;
    loading: boolean;
    signInWithGoogle: () => Promise<void>;
    logout: () => Promise<void>;
    toggleFavorite: (shopId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null,
    userProfile: null,
    loading: true,
    signInWithGoogle: async () => { },
    logout: async () => { },
    toggleFavorite: async () => { },
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            setUser(firebaseUser);

            if (firebaseUser) {
                // Fetch or create user profile in Firestore
                const userDocRef = doc(db, "users", firebaseUser.uid);
                const userDoc = await getDoc(userDocRef);

                if (userDoc.exists()) {
                    setUserProfile(userDoc.data() as UserProfile);
                } else {
                    // New user -> Create profile with default 'user' role
                    const newProfile: UserProfile = {
                        uid: firebaseUser.uid,
                        email: firebaseUser.email || "",
                        displayName: firebaseUser.displayName || "User",
                        role: "user", // Default role
                        favoriteShopIds: [],
                        createdAt: serverTimestamp() as unknown as Timestamp,
                    };
                    await setDoc(userDocRef, newProfile);
                    setUserProfile(newProfile);
                }
            } else {
                setUserProfile(null);
            }

            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const signInWithGoogle = async () => {
        const provider = new GoogleAuthProvider();
        try {
            await signInWithPopup(auth, provider);
        } catch (error) {
            console.error("Error signing in with Google", error);
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Error signing out", error);
        }
    };

    const toggleFavorite = async (shopId: string) => {
        if (!user || !userProfile) return;

        const isCurrentlyFavorite = userProfile.favoriteShopIds?.includes(shopId);
        const userRef = doc(db, "users", user.uid);

        try {
            // Optimistic UI update
            const newFavorites = isCurrentlyFavorite
                ? (userProfile.favoriteShopIds || []).filter(id => id !== shopId)
                : [...(userProfile.favoriteShopIds || []), shopId];

            setUserProfile({ ...userProfile, favoriteShopIds: newFavorites });

            // Backend update
            await updateDoc(userRef, {
                favoriteShopIds: isCurrentlyFavorite ? arrayRemove(shopId) : arrayUnion(shopId)
            });

        } catch (error) {
            console.error("Error toggling favorite", error);
            // Revert on error (fetch fresh profile)
            const freshDoc = await getDoc(userRef);
            if (freshDoc.exists()) setUserProfile(freshDoc.data() as UserProfile);
        }
    };

    return (
        <AuthContext.Provider value={{ user, userProfile, loading, signInWithGoogle, logout, toggleFavorite }}>
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
