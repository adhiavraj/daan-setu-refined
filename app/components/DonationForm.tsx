"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Heart, ShieldCheck, Mail, MapPin, Calendar, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NGO } from "@/lib/db";

interface DonationFormProps {
  ngo: NGO;
  isLoggedIn: boolean;
}

export default function DonationForm({ ngo, isLoggedIn }: DonationFormProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"money" | "food" | "clothes" | "essentials">("money");

  // Money states
  const [customAmount, setCustomAmount] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<number | null>(100);

  // Item states
  const [quantity, setQuantity] = useState("1");
  const [description, setDescription] = useState("");
  const [pickupAddress, setPickupAddress] = useState("");
  const [pickupDate, setPickupDate] = useState("");

  const acceptedTypes = ngo.acceptedDonations.split(",");

  // Helper presets
  const presets = [25, 50, 100, 250, 500];

  const handlePresetSelect = (val: number) => {
    setSelectedPreset(val);
    setCustomAmount("");
  };

  const handleCustomAmountChange = (val: string) => {
    setCustomAmount(val);
    setSelectedPreset(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isLoggedIn) {
      router.push(`/login?callbackUrl=/ngo/${ngo.slug}`);
      return;
    }

    if (activeTab === "money") {
      const finalAmount = selectedPreset !== null ? selectedPreset : parseFloat(customAmount);
      if (isNaN(finalAmount) || finalAmount <= 0) {
        alert("Please enter or select a valid donation amount.");
        return;
      }
      router.push(`/ngo/${ngo.slug}/donate?type=money&amount=${finalAmount}`);
    } else {
      if (!description.trim()) {
        alert("Please describe the items you wish to donate.");
        return;
      }
      if (parseInt(quantity) <= 0 || isNaN(parseInt(quantity))) {
        alert("Please enter a valid quantity.");
        return;
      }
      if (!pickupAddress.trim()) {
        alert("Please enter a pickup address.");
        return;
      }
      if (!pickupDate) {
        alert("Please select a pickup date.");
        return;
      }

      const encodedDesc = encodeURIComponent(description);
      const encodedAddress = encodeURIComponent(pickupAddress);
      
      router.push(
        `/ngo/${ngo.slug}/donate?type=${activeTab}&qty=${quantity}&desc=${encodedDesc}&address=${encodedAddress}&date=${pickupDate}`
      );
    }
  };

  return (
    <Card className="bg-[#0d0e12]/80 border-white/5 shadow-2xl rounded-2xl overflow-hidden">
      <CardHeader className="bg-zinc-900/40 border-b border-white/5 p-6 sm:p-8">
        <CardTitle className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
          <Heart className="w-5 h-5 text-emerald-400 fill-emerald-400/10" />
          Make a Contribution
        </CardTitle>
        <CardDescription className="text-zinc-400 text-xs sm:text-sm">
          Select your donation type and support {ngo.name} today.
        </CardDescription>
      </CardHeader>

      <CardContent className="p-6 sm:p-8">
        {!isLoggedIn ? (
          <div className="flex flex-col items-center justify-center text-center py-10 px-4">
            <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center mb-5">
              <Lock className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-white tracking-tight">Authentication Required</h3>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-sm mt-2 mb-6 leading-relaxed">
              To guarantee donor security, tracking and wallet synchronization, please sign in before making a donation.
            </p>
            <Button
              onClick={() => router.push(`/login?callbackUrl=/ngo/${ngo.slug}`)}
              className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold rounded-xl"
            >
              Sign In to Continue
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Donation Type Selector Tabs */}
            <div>
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-3">
                Donation Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(["money", "food", "clothes", "essentials"] as const).map((type) => {
                  const isAccepted = acceptedTypes.includes(type);
                  const isSelected = activeTab === type;
                  
                  return (
                    <button
                      key={type}
                      type="button"
                      disabled={!isAccepted}
                      onClick={() => setActiveTab(type)}
                      className={`h-12 text-xs font-bold rounded-xl border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        !isAccepted
                          ? "bg-zinc-950/20 text-zinc-600 border-zinc-900/40 cursor-not-allowed"
                          : isSelected
                            ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                            : "bg-zinc-900/30 text-zinc-400 border-white/5 hover:text-white hover:bg-zinc-800/40"
                      }`}
                    >
                      {type === "money" && "💵"}
                      {type === "food" && "🍲"}
                      {type === "clothes" && "👕"}
                      {type === "essentials" && "📦"}
                      <span className="capitalize">{type}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Render form fields based on active tab */}
            {activeTab === "money" ? (
              <div className="space-y-5 animate-in fade-in duration-200">
                {/* Presets */}
                <div>
                  <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block mb-3">
                    Select Preset Amount ($)
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {presets.map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => handlePresetSelect(preset)}
                        className={`h-11 px-4.5 rounded-xl border text-xs font-mono font-bold transition-all cursor-pointer ${
                          selectedPreset === preset
                            ? "bg-emerald-500 text-black border-emerald-500 shadow-sm"
                            : "bg-zinc-900/40 text-zinc-300 border-white/5 hover:text-white hover:bg-zinc-800/40"
                        }`}
                      >
                        ${preset}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Custom Amount */}
                <div className="space-y-2">
                  <Label htmlFor="custom-amount" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Or Enter Custom Amount ($)
                  </Label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400 font-mono font-medium">$</span>
                    <Input
                      id="custom-amount"
                      type="number"
                      placeholder="Enter amount..."
                      min="1"
                      value={customAmount}
                      onChange={(e) => handleCustomAmountChange(e.target.value)}
                      className="pl-8 h-12 bg-zinc-900/50 border-white/5 focus-visible:ring-emerald-500/25 placeholder:text-zinc-500 rounded-xl font-mono text-zinc-100 font-medium"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4 animate-in fade-in duration-200">
                
                {/* Description of item */}
                <div className="space-y-2">
                  <Label htmlFor="item-desc" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Item Description & Details
                  </Label>
                  <Input
                    id="item-desc"
                    placeholder={`List the ${activeTab} items you wish to donate...`}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="h-12 bg-zinc-900/50 border-white/5 focus-visible:ring-emerald-500/25 placeholder:text-zinc-500 rounded-xl"
                  />
                </div>

                {/* Quantity */}
                <div className="space-y-2">
                  <Label htmlFor="quantity" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Total Quantity (Units/Packs)
                  </Label>
                  <Input
                    id="quantity"
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="h-12 bg-zinc-900/50 border-white/5 focus-visible:ring-emerald-500/25 rounded-xl font-mono"
                  />
                </div>

                {/* Pickup Address */}
                <div className="space-y-2">
                  <Label htmlFor="address" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Pickup Address
                  </Label>
                  <textarea
                    id="address"
                    rows={3}
                    placeholder="Enter full physical address for courier collection..."
                    value={pickupAddress}
                    onChange={(e) => setPickupAddress(e.target.value)}
                    className="w-full p-4 text-sm bg-zinc-900/50 border border-white/5 focus:border-emerald-500/50 focus:outline-none placeholder:text-zinc-500 rounded-xl text-zinc-100 leading-relaxed"
                  />
                </div>

                {/* Pickup Date */}
                <div className="space-y-2">
                  <Label htmlFor="date" className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                    Preferred Pickup Date
                  </Label>
                  <Input
                    id="date"
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={pickupDate}
                    onChange={(e) => setPickupDate(e.target.value)}
                    className="h-12 bg-zinc-900/50 border-white/5 focus-visible:ring-emerald-500/25 rounded-xl text-zinc-200"
                  />
                </div>

              </div>
            )}

            {/* Submit button */}
            <Button
              type="submit"
              className="w-full h-12 bg-emerald-500 hover:bg-emerald-600 text-black font-bold rounded-xl mt-4"
            >
              Continue to Secure Checkout
            </Button>

          </form>
        )}
      </CardContent>

      <CardFooter className="bg-zinc-900/20 border-t border-white/5 px-6 py-4 flex items-center justify-center gap-2 text-zinc-500 text-[10px] uppercase font-semibold tracking-wider">
        <ShieldCheck className="w-4 h-4 text-emerald-400" />
        Safe & Encrypted Simulation
      </CardFooter>
    </Card>
  );
}
