"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, MapPin, CheckCircle2, ShieldCheck, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { NGO } from "@/lib/db";

interface NGOListProps {
  ngos: NGO[];
}

const CATEGORIES = ["all", "hunger", "education", "children", "women", "environment"];

export default function NGOList({ ngos }: NGOListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");

  const filteredNgos = ngos.filter((ngo) => {
    const matchesSearch =
      ngo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ngo.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ngo.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory =
      activeCategory === "all" || ngo.category.toLowerCase() === activeCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const getCategoryEmoji = (cat: string) => {
    switch (cat.toLowerCase()) {
      case "hunger": return "🍲";
      case "education": return "📚";
      case "children": return "🧸";
      case "women": return "👩";
      case "environment": return "🌱";
      default: return "🌟";
    }
  };

  return (
    <section id="ngos" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-white/5">
      <div className="flex flex-col gap-10">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Supported Organizations
            </h2>
            <p className="text-zinc-400 mt-2.5 text-sm sm:text-base leading-relaxed">
              Browse through our verified partner NGOs and support their causes. Filter by their domain or search directly by location or name.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:max-w-xs">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <Input
              type="text"
              placeholder="Search NGOs or locations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 bg-zinc-900/50 border-white/5 focus-visible:ring-emerald-500/25 placeholder:text-zinc-500 rounded-xl"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2 pb-2 overflow-x-auto scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl border capitalize transition-all shrink-0 cursor-pointer ${
                activeCategory === cat
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/25 shadow-sm shadow-emerald-500/5"
                  : "bg-zinc-900/40 text-zinc-400 border-white/5 hover:text-white hover:bg-zinc-800/40"
              }`}
            >
              <span className="mr-1.5">{getCategoryEmoji(cat)}</span>
              {cat}
            </button>
          ))}
        </div>

        {/* NGO Cards Grid */}
        {filteredNgos.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {filteredNgos.map((ngo) => (
              <Card
                key={ngo.slug}
                className="flex flex-col h-full bg-[#0d0e12]/60 hover:bg-[#0f1116]/80 border-white/5 transition-all duration-300 group overflow-hidden hover:translate-y-[-2px] rounded-2xl"
              >
                {/* Image block */}
                <div className="relative h-48 overflow-hidden bg-zinc-900 shrink-0">
                  <img
                    src={ngo.image}
                    alt={ngo.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  
                  {/* Floating category badge */}
                  <Badge className="absolute top-4 left-4 bg-zinc-900/75 backdrop-blur-md border border-white/10 text-zinc-200 uppercase text-[9px] font-bold tracking-wider rounded-lg px-2.5 py-1">
                    {getCategoryEmoji(ngo.category)} {ngo.category}
                  </Badge>

                  {/* Impact text inside image bottom */}
                  <div className="absolute bottom-4 left-4 flex flex-col">
                    <span className="text-xl font-bold text-white tracking-tight">{ngo.impactNumber}</span>
                    <span className="text-[10px] text-zinc-300 font-medium uppercase tracking-wide">{ngo.impactLabel}</span>
                  </div>
                </div>

                <CardHeader className="p-5 pb-2">
                  <div className="flex items-start justify-between gap-3">
                    <CardTitle className="text-lg font-bold text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                      {ngo.name}
                    </CardTitle>
                    {ngo.verified && (
                      <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-zinc-400 text-xs mt-1.5 font-medium">
                    <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                    <span>{ngo.location}</span>
                  </div>
                </CardHeader>

                <CardContent className="p-5 pt-0 pb-4 flex-grow">
                  <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed line-clamp-3">
                    {ngo.description}
                  </p>
                </CardContent>

                <CardFooter className="p-5 pt-0 border-t border-white/5 flex flex-col gap-4 mt-auto">
                  
                  {/* Accepted donations */}
                  <div className="w-full pt-4">
                    <span className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider block mb-2">
                      Accepted Donations
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {ngo.acceptedDonations.split(",").map((type) => (
                        <span
                          key={type}
                          className="px-2.5 py-0.5 rounded-md text-[10px] font-medium border border-zinc-800 bg-zinc-900/60 text-zinc-300 capitalize"
                        >
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link href={`/ngo/${ngo.slug}`} className="w-full">
                    <Button
                      variant="outline"
                      className="w-full h-10.5 rounded-xl border-white/10 bg-zinc-900/50 hover:bg-emerald-500 hover:border-emerald-500 hover:text-black font-semibold text-xs transition-all duration-200"
                    >
                      <Heart className="w-3.5 h-3.5 mr-1.5 fill-current" />
                      Support Organization
                    </Button>
                  </Link>

                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-16 px-4 border border-dashed border-white/5 rounded-2xl bg-zinc-900/10">
            <span className="text-3xl">🔍</span>
            <h3 className="text-base font-bold text-white mt-3">No NGOs Found</h3>
            <p className="text-zinc-500 text-xs mt-1 text-center max-w-xs">
              No results matched &quot;{searchTerm}&quot; inside &quot;{activeCategory}&quot;. Try adjusting your search query or filters.
            </p>
          </div>
        )}

      </div>
    </section>
  );
}
