"use client";

import { motion } from "motion/react";
import { Heart, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function Hero() {
  const scrollToNgos = () => {
    const el = document.getElementById("ngos");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section className="relative isolate overflow-hidden bg-[#07080a] py-24 sm:py-32 min-h-[90vh] flex items-center">
      {/* Premium ambient light spots */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute -top-40 left-1/4 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px] opacity-60 animate-pulse" />
        <div className="absolute top-1/2 right-1/4 w-[400px] h-[400px] bg-emerald-400/5 rounded-full blur-[100px] opacity-40" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-emerald-600/5 rounded-full blur-[120px]" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full">
        <div className="text-center flex flex-col items-center max-w-4xl mx-auto">

          {/* Sparkle Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="mb-6 sm:mb-8"
          >
            <Badge
              className="
                rounded-full
                px-4.5
                py-1.5
                border
                border-white/10
                bg-zinc-900/60
                backdrop-blur-md
                text-zinc-300
                shadow-sm
                font-medium
                text-xs
                tracking-wide
              "
            >
              <Sparkles className="w-3.5 h-3.5 text-emerald-400 mr-2 animate-pulse" />
              Trusted by 10,000+ Generous Donors
            </Badge>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="
              text-3xl
              sm:text-5xl
              md:text-6xl
              lg:text-7xl
              font-extrabold
              tracking-tight
              leading-[1.05]
              text-white
              font-sans
            "
          >
            Helping Kindness <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              Find the Right Place.
            </span>
          </motion.h1>

          {/* Subheading Description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="
              mt-6
              sm:mt-8
              text-base
              sm:text-lg
              md:text-xl
              leading-7
              text-zinc-400
              max-w-2xl
            "
          >
            Support verified NGOs with money, food, clothes, or essentials.
            Every donation, big or small, directly impacts lives and bridges communities.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3, ease: "easeOut" }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4.5 mt-10 w-full sm:w-auto"
          >
            <Button
              onClick={scrollToNgos}
              size="lg"
              className="
                w-full sm:w-auto
                h-13
                rounded-lg
                px-8
                font-semibold
                bg-emerald-500
                hover:bg-emerald-600
                text-black
                shadow-lg
                shadow-emerald-500/10
                border border-transparent
                transition-all
                duration-200
                group
              "
            >
              <Heart className="w-4 h-4 mr-2 transition-transform group-hover:scale-110 text-black fill-black/10" />
              Start Donating Now
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5" />
            </Button>

            <Button
              onClick={scrollToNgos}
              variant="outline"
              size="lg"
              className="
                w-full sm:w-auto
                h-13
                rounded-lg
                px-8
                bg-zinc-900/40
                backdrop-blur-sm
                border-white/10
                hover:bg-zinc-800/60
                text-zinc-300
                hover:text-white
                font-medium
                transition-all
              "
            >
              Explore NGOs
            </Button>
          </motion.div>

          {/* Clean Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4, ease: "easeOut" }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-6 w-full max-w-3xl mx-auto mt-20 pt-10 border-t border-white/5"
          >
            {[
              { value: "500+", label: "Verified NGOs" },
              { value: "$2.5M+", label: "Total Donated" },
              { value: "75K+", label: "Lives Impacted" },
            ].map((stat, index) => (
              <div
                key={index}
                className="
                  flex flex-col items-center justify-center
                  p-6
                  rounded-lg
                  border border-white/5
                  bg-zinc-900/25
                  backdrop-blur-sm
                  shadow-md
                "
              >
                <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
                  {stat.value}
                </div>
                <div className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mt-1.5">
                  {stat.label}
                </div>
              </div>
            ))}
          </motion.div>

        </div>
      </div>
    </section>
  );
}
