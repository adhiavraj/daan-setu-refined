"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, User, LogOut, Wallet, Sparkles, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSession, signOut } from "next-auth/react";
import { fetchWalletBalance } from "@/actions/wallet";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const { data: session, status } = useSession();
  const pathname = usePathname();

  const isLoggedIn = status === "authenticated";

  // Fetch wallet balance when authenticated
  useEffect(() => {
    if (isLoggedIn) {
      fetchWalletBalance().then((res) => {
        if (res.success) {
          setWalletBalance(res.balance);
        }
      });
    }
  }, [isLoggedIn, pathname]); // Refetch balance on navigation changes too

  // Monitor custom events for wallet deduction
  useEffect(() => {
    const handleWalletUpdate = () => {
      if (isLoggedIn) {
        fetchWalletBalance().then((res) => {
          if (res.success) {
            setWalletBalance(res.balance);
          }
        });
      }
    };
    window.addEventListener("wallet-updated", handleWalletUpdate);
    return () => window.removeEventListener("wallet-updated", handleWalletUpdate);
  }, [isLoggedIn]);

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Browse NGOs", href: "/#ngos" },
    { name: "Impact Dashboard", href: "/impact", protected: true },
  ];

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-[#07080a]/80 backdrop-blur-md border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">

          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 transition-transform group-hover:scale-105">
              <Heart className="w-5 h-5 text-emerald-400 fill-emerald-400/10" />
              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-bold tracking-tight text-white font-sans">
                Daan<span className="text-emerald-400">Setu</span>
              </span>
              <span className="text-[10px] text-zinc-500 -mt-1 tracking-wider uppercase font-medium">
                Refined Giving
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              if (link.protected && !isLoggedIn) return null;

              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`px-4 py-2 text-sm font-medium transition-all rounded-lg ${isActive
                      ? "text-emerald-400 bg-emerald-500/5 border border-emerald-500/10"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/40"
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA & User Info */}
          <div className="hidden md:flex items-center gap-4">
            {isLoggedIn && walletBalance !== null && (
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800/80 shadow-inner">
                <Wallet className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-zinc-300 font-mono">
                  {formatCurrency(walletBalance)}
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
            )}

            {!isLoggedIn ? (
              <div className="flex items-center gap-2">
                <Link href="/login">
                  <Button variant="ghost" size="sm" className="text-zinc-400 hover:text-white hover:bg-zinc-800/40">
                    Sign In
                  </Button>
                </Link>
                <Link href="/register">
                  <Button size="sm" className="bg-emerald-500 hover:bg-emerald-600 text-black font-semibold rounded-xl">
                    Get Started
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-zinc-900/60 border border-zinc-800/40">
                  <div className="w-5 h-5 rounded-full bg-emerald-500/15 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <span className="text-xs font-medium text-zinc-300">
                    {session.user?.name}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  className="w-9 h-9 rounded-xl hover:bg-red-500/10 hover:text-red-400 border border-transparent hover:border-red-500/20 text-zinc-400"
                  onClick={() => signOut({ callbackUrl: "/" })}
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800/60 transition-colors"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-zinc-900 bg-[#07080a]"
          >
            <div className="px-4 pt-2 pb-6 space-y-3">
              {navLinks.map((link) => {
                if (link.protected && !isLoggedIn) return null;

                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-3 rounded-xl text-base font-medium text-zinc-300 hover:text-white hover:bg-zinc-800/40 transition-colors"
                  >
                    {link.name}
                  </Link>
                );
              })}

              <div className="pt-4 border-t border-zinc-900 space-y-3">
                {isLoggedIn && walletBalance !== null && (
                  <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-zinc-900">
                    <div className="flex items-center gap-2">
                      <Wallet className="w-4.5 h-4.5 text-emerald-400" />
                      <span className="text-sm text-zinc-400">Wallet Balance</span>
                    </div>
                    <span className="text-base font-bold text-white font-mono">
                      {formatCurrency(walletBalance)}
                    </span>
                  </div>
                )}

                {!isLoggedIn ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link href="/login" onClick={() => setIsMenuOpen(false)} className="w-full">
                      <Button variant="outline" className="w-full h-11 border-zinc-850 hover:bg-zinc-800/40 text-zinc-300">
                        Sign In
                      </Button>
                    </Link>
                    <Link href="/register" onClick={() => setIsMenuOpen(false)} className="w-full">
                      <Button className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold">
                        Get Started
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl bg-zinc-900/45 border border-zinc-800/30">
                      <User className="w-4 h-4 text-emerald-400" />
                      <span className="text-sm font-medium text-zinc-300">
                        {session.user?.name}
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      className="w-full h-11 border-red-500/20 text-red-400 bg-red-500/5 hover:bg-red-500/10 hover:text-red-300"
                      onClick={() => {
                        setIsMenuOpen(false);
                        signOut({ callbackUrl: "/" });
                      }}
                    >
                      <LogOut className="w-4.5 h-4.5 mr-2" />
                      Sign Out
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
