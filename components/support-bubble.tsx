"use client";

import { useState } from "react";
import { MessageCircle, Mail, Phone, X } from "lucide-react";

export function SupportBubble() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4">
            {/* Pop-up Menu */}
            {isOpen && (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-2 min-w-[200px] animate-in slide-in-from-bottom-2 fade-in duration-200">
                    <div className="p-3 pb-2 border-b border-gray-50 flex justify-between items-center mb-2">
                        <span className="font-serif font-bold text-[#1B4332]">Contact Support</span>
                        <button onClick={() => setIsOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors">
                            <X className="h-4 w-4" />
                        </button>
                    </div>

                    <a
                        href="mailto:destindeals.in@gmail.com"
                        className="flex items-center gap-3 p-3 hover:bg-[#EAF3EC] rounded-xl transition-colors group text-gray-700 hover:text-[#1B4332]"
                    >
                        <div className="p-2 bg-white rounded-full shadow-sm group-hover:shadow-none">
                            <Mail className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-sm">Email Us</span>
                    </a>

                    <a
                        href="https://wa.me/918547878436"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 p-3 hover:bg-[#EAF3EC] rounded-xl transition-colors group text-gray-700 hover:text-[#1B4332]"
                    >
                        <div className="p-2 bg-white rounded-full shadow-sm group-hover:shadow-none">
                            <Phone className="h-4 w-4" />
                        </div>
                        <span className="font-medium text-sm">WhatsApp</span>
                    </a>
                </div>
            )}

            {/* Floating Bubble Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center justify-center h-14 w-14 rounded-full shadow-lg transition-transform hover:scale-105 active:scale-95 z-50 ${isOpen ? "bg-white text-[#1B4332] border border-gray-200" : "bg-[#1B4332] text-white hover:bg-[#2d6a4f]"
                    }`}
                aria-label="Customer Support"
            >
                {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
            </button>
        </div>
    );
}
