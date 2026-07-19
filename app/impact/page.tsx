import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { getUserWallet, getUserDonations, Donation } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Wallet, Heart, Package, Calendar, Award, ExternalLink, ShieldCheck, Printer, HeartHandshake } from "lucide-react";
import CertificatePrintButton from "@/app/components/CertificatePrintButton";

export const dynamic = "force-dynamic";

export default async function ImpactDashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/login");
  }

  const userId = session.user.id;
  const userName = session.user.name || "Kind Donor";
  const email = session.user.email || "";

  // Fetch metrics from db
  const walletBalance = await getUserWallet(userId);
  const donations = await getUserDonations(userId);

  // Compute total statistics
  const totalMoney = donations
    .filter((d) => d.type === "money")
    .reduce((sum, d) => sum + (d.amount || 0), 0);

  const totalItems = donations
    .filter((d) => d.type !== "money")
    .reduce((sum, d) => sum + (d.details?.quantity || 1), 0);

  const uniqueNgos = new Set(donations.map((d) => d.ngoId)).size;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getDonationIcon = (type: string) => {
    switch (type) {
      case "money": return "💵";
      case "food": return "🍲";
      case "clothes": return "👕";
      case "essentials": return "📦";
      default: return "💝";
    }
  };

  return (
    <div className="min-h-screen bg-[#07080a] text-zinc-100 pb-24">
      {/* Print styles wrapper */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body * {
            visibility: hidden;
            background: transparent !important;
            color: black !important;
          }
          #kindness-certificate, #kindness-certificate * {
            visibility: visible;
          }
          #kindness-certificate {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            border: 4px double #10b981 !important;
            padding: 40px !important;
            box-shadow: none !important;
            background: white !important;
            color: black !important;
          }
          #kindness-certificate h3, #kindness-certificate p, #kindness-certificate span {
            color: black !important;
          }
        }
      `}} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        {/* Page Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5 pb-8 mb-10">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <HeartHandshake className="w-8 h-8 text-emerald-400" />
              Your Kindness Impact
            </h1>
            <p className="text-zinc-400 mt-2 text-sm sm:text-base">
              Monitor your donations, wallet status, and active shipment courier pickups.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500 font-mono">Profile: {email}</span>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          
          {/* Card: Wallet */}
          <Card className="bg-[#0d0e12]/60 border-white/5 rounded-2xl shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Wallet Balance
              </span>
              <Wallet className="w-4.5 h-4.5 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono leading-tight">
                {formatCurrency(walletBalance)}
              </div>
              <p className="text-[10px] text-zinc-500 mt-1 font-semibold uppercase tracking-wider">
                DUMMY BALANCE
              </p>
            </CardContent>
          </Card>

          {/* Card: Total Money */}
          <Card className="bg-[#0d0e12]/60 border-white/5 rounded-2xl shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Total Donated
              </span>
              <Heart className="w-4.5 h-4.5 text-emerald-400 fill-emerald-400/10" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono leading-tight">
                {formatCurrency(totalMoney)}
              </div>
              <p className="text-[10px] text-emerald-400 mt-1 font-semibold uppercase tracking-wider">
                Cash Impact
              </p>
            </CardContent>
          </Card>

          {/* Card: Total Items */}
          <Card className="bg-[#0d0e12]/60 border-white/5 rounded-2xl shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                Items Contributed
              </span>
              <Package className="w-4.5 h-4.5 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono leading-tight">
                {totalItems} <span className="text-zinc-500 font-sans text-sm">Units</span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1 font-semibold uppercase tracking-wider">
                Food / Clothes / Essentials
              </p>
            </CardContent>
          </Card>

          {/* Card: NGOs Supported */}
          <Card className="bg-[#0d0e12]/60 border-white/5 rounded-2xl shadow-lg">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                NGOs Supported
              </span>
              <ShieldCheck className="w-4.5 h-4.5 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono leading-tight">
                {uniqueNgos} <span className="text-zinc-500 font-sans text-sm">Orgs</span>
              </div>
              <p className="text-[10px] text-zinc-500 mt-1 font-semibold uppercase tracking-wider">
                Verified Partners
              </p>
            </CardContent>
          </Card>

        </div>

        {/* Dashboard split content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 sm:gap-12 items-start">
          
          {/* Left / Center columns: Timeline logs */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-bold text-white tracking-tight">
                Donation History Timeline
              </h2>
              <Badge className="bg-zinc-900 border-white/5 text-zinc-400 font-mono text-[10px] py-1 px-2.5">
                {donations.length} Logs Found
              </Badge>
            </div>

            {donations.length > 0 ? (
              <div className="relative border-l border-zinc-800 ml-4.5 space-y-8.5 pb-4">
                {donations.map((donation, index) => (
                  <div key={donation._id?.toString() || index} className="relative pl-8.5 group">
                    {/* Circle icon on timeline node */}
                    <div className="absolute -left-[15px] top-1 w-[30px] h-[30px] rounded-full bg-zinc-900 border border-zinc-800 flex items-center justify-center text-sm shadow-md transition-colors group-hover:border-emerald-500/40">
                      {getDonationIcon(donation.type)}
                    </div>

                    <div className="p-5.5 rounded-2xl border border-white/5 bg-[#0d0e12]/45 hover:bg-[#0d0e12]/80 transition-all space-y-3 shadow-sm">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5">
                          <Link
                            href={`/ngo/${donation.ngoSlug}`}
                            className="text-base font-bold text-white hover:text-emerald-400 transition-colors flex items-center gap-1.5"
                          >
                            {donation.ngoName}
                            <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                          </Link>
                        </div>
                        
                        <span className="text-[10px] font-mono text-zinc-500 flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(donation.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-4 text-xs">
                        
                        {donation.type === "money" ? (
                          <div className="flex items-center gap-2">
                            <span className="text-zinc-500">Donation Amount:</span>
                            <span className="text-emerald-400 font-bold font-mono">
                              {formatCurrency(donation.amount!)}
                            </span>
                          </div>
                        ) : (
                          <div className="flex flex-col gap-1 w-full bg-zinc-950/45 p-3.5 rounded-xl border border-white/5 text-zinc-400">
                            <div className="flex justify-between">
                              <span>Courier Details:</span>
                              <span className="text-white font-semibold capitalize">{donation.type}</span>
                            </div>
                            <div className="flex justify-between mt-1">
                              <span>Description:</span>
                              <span className="text-zinc-200 text-right max-w-[280px] line-clamp-1">{donation.details?.description}</span>
                            </div>
                            <div className="flex justify-between mt-1">
                              <span>Quantity:</span>
                              <span className="text-zinc-200 font-semibold">{donation.details?.quantity} units</span>
                            </div>
                            <div className="flex justify-between mt-1">
                              <span>Courier Partner:</span>
                              <span className="text-zinc-300 font-semibold">{donation.details?.carrier}</span>
                            </div>
                            <div className="flex justify-between mt-2 pt-2 border-t border-white/5 font-mono text-[10px]">
                              <span className="text-zinc-500">Tracking Code:</span>
                              <span className="text-emerald-400 font-bold">{donation.details?.trackingId}</span>
                            </div>
                          </div>
                        )}

                        <div className="flex items-center justify-between w-full mt-1 border-t border-white/5 pt-3">
                          <span className="text-[10px] text-zinc-500 uppercase font-semibold tracking-wider">
                            Transaction Status
                          </span>
                          <Badge className={
                            donation.type === "money"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 text-[10px] rounded-lg px-2.5 py-0.5"
                              : "bg-blue-500/10 text-blue-400 border border-blue-500/25 text-[10px] rounded-lg px-2.5 py-0.5"
                          }>
                            {donation.type === "money" ? "COMPLETED" : "PICKUP SCHEDULED"}
                          </Badge>
                        </div>

                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 px-4 border border-dashed border-white/5 rounded-2xl bg-zinc-900/10 text-center">
                <span className="text-3xl">💝</span>
                <h3 className="text-base font-bold text-white mt-4">No Donations Yet</h3>
                <p className="text-zinc-400 text-xs mt-1.5 max-w-sm mb-6 leading-relaxed">
                  Your timeline is currently empty! Navigate to the directory to explore verify partner NGOs and make your first donation.
                </p>
                <Link href="/#ngos">
                  <Button className="bg-emerald-500 hover:bg-emerald-600 text-black font-bold rounded-xl px-6 h-10.5">
                    Start Donating Now
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Right Column: Certificate of Kindness */}
          <div className="lg:col-span-1 space-y-6">
            <h2 className="text-xl font-bold text-white tracking-tight">
              Honors & Badges
            </h2>
            
            {/* The Certificate card */}
            <Card
              id="kindness-certificate"
              className="bg-[#0f1116] border border-amber-500/20 text-center shadow-xl relative overflow-hidden rounded-2xl"
            >
              {/* Corner certificate borders */}
              <div className="absolute top-3 left-3 w-6 h-6 border-t-2 border-l-2 border-amber-500/30" />
              <div className="absolute top-3 right-3 w-6 h-6 border-t-2 border-r-2 border-amber-500/30" />
              <div className="absolute bottom-3 left-3 w-6 h-6 border-b-2 border-l-2 border-amber-500/30" />
              <div className="absolute bottom-3 right-3 w-6 h-6 border-b-2 border-r-2 border-amber-500/30" />

              <CardHeader className="pt-10 pb-2 flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mb-3">
                  <Award className="w-6 h-6 text-amber-500" />
                </div>
                <CardTitle className="text-lg font-serif font-black text-amber-500 tracking-wider uppercase">
                  Certificate of Kindness
                </CardTitle>
                <CardDescription className="text-zinc-500 text-[10px] font-sans font-bold uppercase tracking-widest mt-1">
                  OFFICIAL RECOGNITION
                </CardDescription>
              </CardHeader>

              <CardContent className="px-6 py-6 space-y-4">
                <p className="text-zinc-400 text-xs leading-relaxed italic">
                  This honor is proudly presented to
                </p>
                <div className="text-xl font-bold text-white tracking-tight border-b border-zinc-800 pb-2.5 max-w-[200px] mx-auto">
                  {userName}
                </div>
                <p className="text-zinc-400 text-[11px] leading-relaxed max-w-xs mx-auto">
                  in sincere gratitude for their outstanding contributions and kindness. By connecting with verified NGOs, you have played an active role in feeding futures and bridging communities.
                </p>
                
                {donations.length > 0 ? (
                  <div className="pt-2 text-[10px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    Verified Daan Setu Donor
                  </div>
                ) : (
                  <div className="pt-2 text-[10px] text-zinc-500 uppercase tracking-wider">
                    Certificate unlocks after 1st donation
                  </div>
                )}
              </CardContent>

              <CardFooter className="pb-10 pt-2 flex flex-col items-center justify-center gap-3">
                <span className="text-[9px] text-zinc-600 font-mono tracking-widest uppercase block border-t border-zinc-900 pt-3.5 w-1/2">
                  DAAN SETU BOARD
                </span>
                
                {donations.length > 0 && (
                  <CertificatePrintButton />
                )}
              </CardFooter>
            </Card>
          </div>

        </div>

      </div>
    </div>
  );
}
