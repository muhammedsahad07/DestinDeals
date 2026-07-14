import React from "react";

export function DistrictDoodle({ district, className }: { district: string; className?: string }) {
    const doodles: Record<string, React.ReactNode> = {
        Ernakulam: (
            <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/kochi.svg" alt="Ernakulam doodle" className={className} style={{ width: '100%', height: '100%' }} />
            </>
        ),
        Kozhikode: (
            <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/kozhikode.svg" alt="Kozhikode doodle" className={className} style={{ width: '100%', height: '100%' }} />
            </>
        ),
        Kannur: (
            <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/kannur.svg" alt="Kannur doodle" className={className} style={{ width: '100%', height: '100%' }} />
            </>
        )
    };

    return doodles[district] || null;
}
