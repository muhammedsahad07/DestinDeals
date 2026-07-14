"use client";

import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";
import { Button } from "./ui/button";
import { usePathname } from "next/navigation";

export function InstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [isInstallable, setIsInstallable] = useState(false);
    const [isDismissed, setIsDismissed] = useState(false);
    const pathname = usePathname();

    useEffect(() => {
        // Listen for the beforeinstallprompt event
        const handleBeforeInstallPrompt = (e: Event) => {
            // Prevent the mini-infobar from appearing on mobile
            e.preventDefault();
            // Stash the event so it can be triggered later.
            setDeferredPrompt(e);
            // Update UI notify the user they can install the PWA
            setIsInstallable(true);
        };

        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

        // Check if the app is already installed
        window.addEventListener("appinstalled", () => {
            // Clear the deferredPrompt so it can be garbage collected
            setDeferredPrompt(null);
            setIsInstallable(false);
            console.log("PWA was installed");
        });

        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
        };
    }, []);

    const handleInstallClick = async () => {
        if (!deferredPrompt) return;

        // Show the install prompt
        deferredPrompt.prompt();

        // Wait for the user to respond to the prompt
        const { outcome } = await deferredPrompt.userChoice;

        // We've used the prompt, and can't use it again, throw it away
        setDeferredPrompt(null);
        setIsInstallable(false);
    };

    const handleDismiss = () => {
        setIsDismissed(true);
    };

    if (!isInstallable || isDismissed || pathname !== "/") {
        return null;
    }

    return (
        <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-4 md:w-96 bg-white rounded-2xl shadow-xl border border-gray-100 p-4 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                    <div className="h-12 w-12 bg-[#EAF3EC] rounded-xl flex items-center justify-center shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src="/icon-192x192.png" alt="App Icon" className="h-8 w-8 object-contain" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-[#1B4332]">Install DestinDeals</h3>
                        <p className="text-xs text-gray-500 mt-0.5">Add to your home screen for quick access to nearby deals.</p>
                    </div>
                </div>
                <button onClick={handleDismiss} className="text-gray-400 hover:text-gray-600 p-1 shrink-0">
                    <X className="h-4 w-4" />
                </button>
            </div>
            <div className="mt-4 flex gap-2">
                <Button
                    onClick={handleInstallClick}
                    className="w-full bg-[#1B4332] hover:bg-[#2d6a4f] text-white rounded-xl shadow-sm"
                >
                    <Download className="mr-2 h-4 w-4" /> Install App
                </Button>
            </div>
        </div>
    );
}
