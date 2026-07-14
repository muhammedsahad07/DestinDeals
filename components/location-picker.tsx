"use client";

import { useEffect, useState } from "react";
import { Map, useMap, MapMarker, MapControls, MarkerContent } from "@/components/ui/map";
import { Card } from "@/components/ui/card";
import { GeoPoint } from "firebase/firestore";

interface LocationPickerProps {
    value?: { latitude: number; longitude: number };
    onChange: (value: { latitude: number; longitude: number }) => void;
    className?: string;
}

function MapClickHandler({ onClick }: { onClick: (coords: { latitude: number; longitude: number }) => void }) {
    const { map } = useMap();

    useEffect(() => {
        if (!map) return;

        const handleClick = (e: maplibregl.MapMouseEvent) => {
            onClick({
                latitude: e.lngLat.lat,
                longitude: e.lngLat.lng,
            });
        };

        map.on("click", handleClick);

        return () => {
            map.off("click", handleClick);
        };
    }, [map, onClick]);

    return null;
}

export function LocationPicker({ value, onChange, className }: LocationPickerProps) {
    // Default center: Kochi, Kerala
    const defaultCenter: [number, number] = [76.2711, 9.9312];

    return (
        <Card className={`h-[300px] w-full overflow-hidden relative ${className}`}>
            <Map
                viewport={{
                    center: [value ? value.longitude : defaultCenter[0], value ? value.latitude : defaultCenter[1]],
                    zoom: 13
                }}
            >
                <MapControls showLocate />
                <MapClickHandler onClick={onChange} />

                {value && (
                    <MapMarker
                        longitude={value.longitude}
                        latitude={value.latitude}
                    >
                        <MarkerContent />
                    </MapMarker>
                )}
            </Map>
        </Card>
    );
}
