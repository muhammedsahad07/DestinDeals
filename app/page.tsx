import Link from "next/link";
import { ShieldCheck, MapPin, Zap, ArrowRight, Store, Download } from "lucide-react";
import { InstallButton } from "@/components/install-button";

export default function LandingPage() {
    return (
        <div className="flex flex-col min-h-screen bg-[#F9F8F3]">
            {/* Hero Section */}
            <section className="space-y-6 pb-8 pt-10 md:pb-12 md:pt-16 lg:py-32">
                <div className="container flex max-w-[64rem] flex-col items-center gap-6 text-center mx-auto">
                    <div className="rounded-full bg-[#EAF3EC] text-[#1B4332] px-5 py-2 text-sm font-medium inline-block">
                        Fresh Deals Daily in Kerala via image uploads
                    </div>
                    <h1 className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold tracking-tight text-[#1B4332] leading-tight">
                        Find the Best <br className="hidden md:block" /> Deals <br className="hidden md:block" /> Near You
                    </h1>
                    <p className="max-w-[42rem] leading-normal text-[#1B4332]/70 sm:text-xl sm:leading-8 font-medium">
                        Discover exclusive offers from local supermarkets and hypermarkets. Save money on your grocery shopping with real-time updates from shops around you.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 mt-4">
                        <Link href="/explore" className="btn btn-lg rounded-full bg-[#1B4332] text-white hover:bg-[#2d6a4f] border-none shadow-sm px-8">
                            Browse Deals <ArrowRight className="ml-2 h-5 w-5" />
                        </Link>
                        <Link href="/shop/register" className="btn btn-lg rounded-full bg-white text-[#1B4332] hover:bg-gray-50 border-none shadow-sm px-8">
                            Register Your Shop
                        </Link>
                    </div>
                </div>
            </section>

            {/* Features Section */}
            {/* Features Section */}
            <section className="container space-y-8 py-12 md:py-24 mx-auto">
                <div className="mx-auto flex max-w-[58rem] flex-col items-center space-y-4 text-center mb-12">
                    <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-[#1B4332]">
                        Why use DestinDeals?
                    </h2>
                    <p className="max-w-[85%] leading-normal text-[#1B4332]/70 sm:text-lg sm:leading-7 font-medium">
                        We bridge the gap between local shops and smart shoppers.
                    </p>
                </div>
                <div className="mx-auto grid justify-center gap-6 sm:grid-cols-2 md:max-w-[80rem] lg:grid-cols-4">
                    <div className="card bg-white shadow-sm border-none rounded-3xl group hover:shadow-md transition-all">
                        <div className="card-body p-8 flex flex-col items-center text-center gap-4">
                            <div className="p-4 bg-[#EAF3EC] rounded-2xl group-hover:scale-110 transition-transform">
                                <Zap className="h-8 w-8 text-[#1B4332]" />
                            </div>
                            <h3 className="font-serif font-bold text-2xl text-[#1B4332]">Real-time</h3>
                            <p className="text-sm text-gray-500 font-medium">
                                View the latest offers as soon as shops post them. No outdated catalogs.
                            </p>
                        </div>
                    </div>

                    <div className="card bg-white shadow-sm border-none rounded-3xl group hover:shadow-md transition-all">
                        <div className="card-body p-8 flex flex-col items-center text-center gap-4">
                            <div className="p-4 bg-[#EAF3EC] rounded-2xl group-hover:scale-110 transition-transform">
                                <MapPin className="h-8 w-8 text-[#1B4332]" />
                            </div>
                            <h3 className="font-serif font-bold text-2xl text-[#1B4332]">Location Based</h3>
                            <p className="text-sm text-gray-500 font-medium">
                                Sort deals by distance. Find the closest savings to your current location.
                            </p>
                        </div>
                    </div>

                    <div className="card bg-white shadow-sm border-none rounded-3xl group hover:shadow-md transition-all">
                        <div className="card-body p-8 flex flex-col items-center text-center gap-4">
                            <div className="p-4 bg-[#EAF3EC] rounded-2xl group-hover:scale-110 transition-transform">
                                <ArrowRight className="h-8 w-8 text-[#1B4332] rotate-180 inline-block -mr-2" /><ArrowRight className="h-8 w-8 text-[#1B4332] inline-block" />
                            </div>
                            <h3 className="font-serif font-bold text-2xl text-[#1B4332]">Compare Deals</h3>
                            <p className="text-sm text-gray-500 font-medium">
                                Easily compare prices across multiple nearby shops to ensure you get the best value.
                            </p>
                        </div>
                    </div>

                    <div className="card bg-white shadow-sm border-none rounded-3xl group hover:shadow-md transition-all">
                        <div className="card-body p-8 flex flex-col items-center text-center gap-4">
                            <div className="p-4 bg-[#EAF3EC] rounded-2xl group-hover:scale-110 transition-transform">
                                <ShieldCheck className="h-8 w-8 text-[#1B4332]" />
                            </div>
                            <h3 className="font-serif font-bold text-2xl text-[#1B4332]">Trusted Shops</h3>
                            <p className="text-sm text-gray-500 font-medium">
                                All shops are verified by our admin team to ensure genuine offers.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats / CTA Section */}
            <section className="container py-12 md:py-24 mx-auto mb-10">
                <div className="mx-auto flex max-w-[58rem] flex-col items-center justify-center gap-6 text-center bg-white p-12 rounded-[3rem] shadow-sm">
                    <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold text-[#1B4332]">
                        Are you a Shop Owner?
                    </h2>
                    <p className="max-w-[85%] leading-normal text-[#1B4332]/70 sm:text-lg sm:leading-7 font-medium">
                        Reach thousands of local customers by listing your daily offers on our platform. It&apos;s free to join.
                    </p>
                    <div className="flex flex-col gap-2 min-[400px]:flex-row mt-4">
                        <Link href="/shop/register" className="btn btn-lg rounded-full bg-[#1B4332] text-white hover:bg-[#2d6a4f] border-none shadow-sm px-8">
                            <Store className="mr-2 h-5 w-5" /> Start Selling
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-6 md:px-8 bg-[#EAF3EC] text-[#1B4332]/70 mt-auto">
                <div className="container flex flex-col items-center justify-between gap-4 md:h-20 md:flex-row mx-auto">
                    <p className="text-center text-sm font-medium leading-loose md:text-left">
                        Made with ❤️ from Kerala
                    </p>
                    <InstallButton />
                </div>
            </footer>
        </div>
    );
}
