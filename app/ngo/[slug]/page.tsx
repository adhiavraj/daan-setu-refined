import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MapPin, ShieldCheck, Heart, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getNgoBySlug } from "@/lib/db";
import { auth } from "@/auth";
import DonationForm from "@/app/components/DonationForm";

export const dynamic = "force-dynamic";

interface NgoPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export default async function NgoDetailPage({ params }: NgoPageProps) {
  const { slug } = await params;
  const ngo = await getNgoBySlug(slug);

  if (!ngo) {
    notFound();
  }

  const session = await auth();
  const isLoggedIn = !!session?.user;

  return (
    <div className="min-h-screen bg-[#07080a] text-zinc-100 pb-20">
      
      {/* Back button and page nav */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-4">
        <Link href="/">
          <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white hover:bg-zinc-800/40">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Organizations
          </Button>
        </Link>
      </div>

      {/* Banner / Header section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <div className="relative h-[250px] sm:h-[350px] rounded-3xl overflow-hidden bg-zinc-900 border border-white/5 shadow-xl">
          <img
            src={ngo.image}
            alt={ngo.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent" />
          
          {/* Headline details floating on banner bottom */}
          <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 right-6 flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="bg-emerald-500/10 hover:bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 capitalize px-3 py-1 rounded-full text-xs font-semibold">
                  {ngo.category}
                </Badge>
                {ngo.verified && (
                  <Badge className="bg-blue-500/10 border border-blue-500/20 text-blue-400 px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Verified Partner
                  </Badge>
                )}
              </div>

              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
                {ngo.name}
              </h1>

              <div className="flex items-center gap-2 text-zinc-300 text-xs sm:text-sm font-medium">
                <MapPin className="w-4.5 h-4.5 text-zinc-400 shrink-0" />
                <span>{ngo.location}</span>
              </div>
            </div>

            {/* Impact indicator */}
            <div className="flex items-center gap-4 bg-zinc-900/60 backdrop-blur-md border border-white/10 rounded-2xl p-4.5 shrink-0 shadow-lg">
              <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <Award className="w-6 h-6 text-emerald-400" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl sm:text-2xl font-black text-white leading-none font-mono">
                  {ngo.impactNumber}
                </span>
                <span className="text-[10px] sm:text-xs text-zinc-400 font-semibold uppercase tracking-wider mt-0.5">
                  {ngo.impactLabel}
                </span>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Main Details and Form layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 sm:mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12 items-start">
          
          {/* Left: Content and mission */}
          <div className="lg:col-span-2 space-y-8 pr-0 lg:pr-4">
            
            {/* Overview / Mission */}
            <div className="space-y-4">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
                Our Mission & Vision
              </h2>
              <div className="h-0.5 w-12 bg-emerald-500 rounded-full" />
              <p className="text-zinc-300 text-sm sm:text-base leading-relaxed font-light">
                {ngo.description}
              </p>
              <p className="text-zinc-400 text-sm leading-relaxed font-light mt-4">
                We believe that every small effort builds a foundation for lasting change. By connecting with donors globally, we are able to sustain our food drives, educational initiatives, rural supplies Surpluses, and emergency support. Your support directly funds our operational expenses, logistics, and ground volunteers working day and night.
              </p>
            </div>

            {/* Highlight Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5.5 rounded-2xl border border-white/5 bg-zinc-900/35 backdrop-blur-sm space-y-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider text-emerald-400">
                  100% Direct Transparancy
                </h3>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                  Every dollar donated and shipment scheduled is tracked inside your Kindness Timeline. We work hand-in-hand to document the outcome of every item.
                </p>
              </div>

              <div className="p-5.5 rounded-2xl border border-white/5 bg-zinc-900/35 backdrop-blur-sm space-y-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider text-emerald-400">
                  Verified Operations
                </h3>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                  Our organization has been fully vetted by the Daan Setu regulatory board, verifying active NGO compliance registration on site.
                </p>
              </div>
            </div>

          </div>

          {/* Right: Donation Form Panel */}
          <div className="lg:col-span-1">
            <DonationForm ngo={ngo} isLoggedIn={isLoggedIn} />
          </div>

        </div>
      </div>

    </div>
  );
}
