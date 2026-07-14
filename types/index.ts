import { Timestamp, GeoPoint } from "firebase/firestore";

export type UserRole = 'user' | 'shop_owner' | 'admin';

export interface UserProfile {
    uid: string;
    email: string;
    displayName: string;
    role: UserRole;
    favoriteShopIds?: string[];
    fcmTokens?: string[];
    createdAt: Timestamp;
}

export type ShopType = 'supermarket' | 'hypermarket';
export type ShopStatus = 'pending' | 'approved' | 'rejected';

export interface Shop {
    id: string;
    ownerId: string;
    name: string;
    type: ShopType;
    district: string;
    location: GeoPoint;
    geoHash: string;
    address: string;
    logoUrl?: string;
    coverImageUrl?: string;
    status: ShopStatus;
    createdAt: Timestamp;
}

export interface Deal {
    id: string;
    shopId: string;
    shopName: string;
    shopDistrict: string;
    shopLocation?: GeoPoint;
    title: string;
    imageUrl: string;
    images?: string[];
    tags: string[];
    views?: number;
    createdAt: Timestamp;
    startDate?: Timestamp;
    endDate?: Timestamp;
    expiresAt?: Timestamp;
}
