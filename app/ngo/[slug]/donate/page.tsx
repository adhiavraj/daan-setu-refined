"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ShieldCheck, Loader2, Heart, Award, ArrowRight, ArrowLeft, RefreshCw, AlertCircle, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { processDonation } from "@/actions/donate";

type FlowStep = "idle" | "verifying" | "processing" | "finalizing" | "success" | "error";

function DonateCheckoutContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();
  const ngoSlug = params.slug as string;

  // Extract query parameters
  const type = searchParams.get("type") as "money" | "food" | "clothes" | "essentials" | null;
  const rawAmount = searchParams.get("amount");
  const amount = rawAmount ? parseFloat(rawAmount) : undefined;
  const qty = searchParams.get("qty") ? parseInt(searchParams.get("qty")!) : undefined;
  const desc = searchParams.get("desc");
  const address = searchParams.get("address");
  const date = searchParams.get("date");

  const [step, setStep] = useState<FlowStep>("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [successDetails, setSuccessDetails] = useState<{
    trackingId?: string;
    carrier?: string;
    newBalance?: number;
    transactionId?: string;
  }>({});

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const handleStartCheckout = async () => {
    if (!type || (type === "money" && !amount) || (type !== "money" && (!qty || !desc || !address || !date))) {
      setErrorMessage("Invalid checkout parameters provided.");
      setStep("error");
      return;
    }

    setErrorMessage("");
    
    // Step 1: Verifying
    setStep("verifying");
    await new Promise((r) => setTimeout(r, 1200));

    // Step 2: Processing
    setStep("processing");
    await new Promise((r) => setTimeout(r, 1500));

    // Step 3: Call Server Action to update database & charge wallet
    setStep("finalizing");
    const res = await processDonation({
      ngoSlug,
      type,
      amount,
      qty,
      desc: desc || undefined,
      address: address || undefined,
      date: date || undefined,
    });

    await new Promise((r) => setTimeout(r, 800));

    if (res.error) {
      setErrorMessage(res.error);
      setStep("error");
    } else {
      // Trigger global event so Header updates its wallet balance indicator
      window.dispatchEvent(new Event("wallet-updated"));

      setSuccessDetails({
        trackingId: res.trackingId,
        carrier: res.carrier,
        newBalance: res.balance,
        transactionId: "TXN-" + Math.floor(10000000 + Math.random() * 90000000),
      });
      setStep("success");
    }
  };

  // Safe check for invalid params on load
  const isInvalid = !type || (type === "money" && !amount) || (type !== "money" && (!qty || !desc || !address || !date));

  return (
    <div className="min-h-[85vh] bg-[#07080a] flex items-center justify-center p-4">
      <div className="w-full max-w-xl">
        <AnimatePresence mode="wait">
          
          {/* Step 1: Confirmation summary prior to launching transaction */}
          {step === "idle" && (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <Card className="bg-[#0d0e12]/80 border-white/5 shadow-2xl rounded-2xl overflow-hidden">
                <CardHeader className="bg-zinc-900/40 border-b border-white/5 p-6">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-xl font-bold text-white">
                      Confirm Donation Details
                    </CardTitle>
                    <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      SECURE GATEWAY
                    </span>
                  </div>
                  <CardDescription className="text-zinc-400 text-xs">
                    Please review your support variables before authorizing the transaction.
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6 space-y-6">
                  {isInvalid ? (
                    <div className="text-center py-6 text-red-400 text-sm flex items-center justify-center gap-2">
                      <AlertCircle className="w-5 h-5" />
                      Error: Invalid checkout arguments in URL.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      
                      {/* Summary fields */}
                      <div className="p-5.5 rounded-2xl border border-white/5 bg-zinc-950/40 space-y-3">
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-zinc-400">Recipient NGO</span>
                          <span className="text-white font-bold capitalize">{ngoSlug.replace(/-/g, " ")}</span>
                        </div>
                        
                        <div className="flex justify-between items-center text-xs sm:text-sm">
                          <span className="text-zinc-400">Contribution Type</span>
                          <span className="text-white font-semibold capitalize font-mono">{type}</span>
                        </div>

                        {type === "money" ? (
                          <>
                            <div className="flex justify-between items-center text-xs sm:text-sm border-t border-white/5 pt-3 mt-1">
                              <span className="text-zinc-400">Funding Source</span>
                              <span className="text-zinc-300 font-medium">Daan Setu Wallet ($999M)</span>
                            </div>
                            <div className="flex justify-between items-center text-base sm:text-lg border-t border-white/5 pt-3 font-bold">
                              <span className="text-white">Total Amount</span>
                              <span className="text-emerald-400 font-mono">{formatCurrency(amount!)}</span>
                            </div>
                          </>
                        ) : (
                          <>
                            <div className="flex justify-between items-start text-xs sm:text-sm border-t border-white/5 pt-3">
                              <span className="text-zinc-400 shrink-0">Items</span>
                              <span className="text-white text-right font-medium leading-tight">{desc}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs sm:text-sm pt-1">
                              <span className="text-zinc-400">Quantity</span>
                              <span className="text-white font-semibold font-mono">{qty} Units</span>
                            </div>
                            <div className="flex justify-between items-start text-xs sm:text-sm pt-1">
                              <span className="text-zinc-400 shrink-0">Collection Point</span>
                              <span className="text-zinc-300 text-right leading-tight max-w-[250px] line-clamp-2">{address}</span>
                            </div>
                            <div className="flex justify-between items-center text-xs sm:text-sm pt-1">
                              <span className="text-zinc-400">Pickup Date</span>
                              <span className="text-emerald-400 font-medium">{date}</span>
                            </div>
                          </>
                        )}
                      </div>

                      {/* Mock QR payment visual for money */}
                      {type === "money" && (
                        <div className="flex flex-col items-center justify-center p-4.5 rounded-2xl border border-white/5 bg-zinc-900/30">
                          <div className="p-3 bg-white rounded-xl mb-3 shadow-lg">
                            <QrCode className="w-24 h-24 text-black" />
                          </div>
                          <span className="text-[10px] text-zinc-400 font-semibold tracking-wider uppercase text-center">
                            Scan to pay (Optional checkout simulation preview)
                          </span>
                        </div>
                      )}

                    </div>
                  )}
                </CardContent>

                <CardFooter className="p-6 border-t border-white/5 flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => router.back()}
                    className="w-1/3 h-11 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800/40 rounded-xl"
                  >
                    Cancel
                  </Button>
                  <Button
                    disabled={isInvalid}
                    onClick={handleStartCheckout}
                    className="w-2/3 h-11 bg-emerald-500 hover:bg-emerald-600 text-black font-bold rounded-xl"
                  >
                    Confirm & Authorize
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )}

          {/* Step 2: Loader Simulation States */}
          {["verifying", "processing", "finalizing"].includes(step) && (
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <Card className="bg-[#0d0e12]/80 border-white/5 shadow-2xl rounded-2xl p-10 flex flex-col items-center justify-center">
                <Loader2 className="w-12 h-12 text-emerald-400 animate-spin mb-6" />
                <h3 className="text-lg font-bold text-white tracking-tight">
                  {step === "verifying" && "Verifying Security Credentials..."}
                  {step === "processing" && "Contacting Secure Gateway Server..."}
                  {step === "finalizing" && "Deducting Wallet & Logging Donation..."}
                </h3>
                <p className="text-zinc-500 text-xs mt-2 max-w-sm">
                  Please do not reload the page or navigate away. Your secure simulated transaction is in progress.
                </p>
                
                {/* Visual steps indicator */}
                <div className="flex items-center gap-1.5 mt-8 w-full max-w-xs justify-center">
                  <div className={`h-1 flex-1 rounded-full ${step === "verifying" || step === "processing" || step === "finalizing" ? "bg-emerald-500" : "bg-zinc-800"}`} />
                  <div className={`h-1 flex-1 rounded-full ${step === "processing" || step === "finalizing" ? "bg-emerald-500" : "bg-zinc-800"}`} />
                  <div className={`h-1 flex-1 rounded-full ${step === "finalizing" ? "bg-emerald-500" : "bg-zinc-800"}`} />
                </div>
              </Card>
            </motion.div>
          )}

          {/* Step 3: Success Screen */}
          {step === "success" && (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card className="bg-[#0d0e12]/80 border-white/5 shadow-2xl rounded-2xl overflow-hidden relative">
                
                {/* Sparkle decorative effect */}
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500" />
                
                <CardHeader className="text-center p-8 pb-4">
                  <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <Heart className="w-7 h-7 text-emerald-400 fill-emerald-400/20" />
                  </div>
                  <CardTitle className="text-2xl font-black text-white">
                    Donation Successful!
                  </CardTitle>
                  <CardDescription className="text-zinc-400 text-xs mt-1">
                    Thank you! Your contribution has been registered successfully.
                  </CardDescription>
                </CardHeader>

                <CardContent className="px-8 py-4 space-y-5">
                  <div className="p-5.5 rounded-2xl bg-zinc-950/50 border border-white/5 space-y-3 font-mono text-xs text-zinc-300">
                    
                    <div className="flex justify-between">
                      <span className="text-zinc-500">Transaction ID</span>
                      <span className="text-white font-bold">{successDetails.transactionId}</span>
                    </div>

                    <div className="flex justify-between">
                      <span className="text-zinc-500">Target NGO</span>
                      <span className="text-white capitalize">{ngoSlug.replace(/-/g, " ")}</span>
                    </div>

                    {type === "money" ? (
                      <>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Amount Charged</span>
                          <span className="text-emerald-400 font-bold">{formatCurrency(amount!)}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/5 pt-3 mt-1">
                          <span className="text-zinc-500">Remaining Balance</span>
                          <span className="text-zinc-300 font-bold">{formatCurrency(successDetails.newBalance || 0)}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Shipment Item</span>
                          <span className="text-white font-semibold line-clamp-1">{desc}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-zinc-500">Scheduled Carrier</span>
                          <span className="text-zinc-300 font-bold">{successDetails.carrier}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/5 pt-3 mt-1">
                          <span className="text-zinc-500">Tracking Code</span>
                          <span className="text-emerald-400 font-black">{successDetails.trackingId}</span>
                        </div>
                      </>
                    )}

                    <div className="flex justify-between">
                      <span className="text-zinc-500">Status</span>
                      <span className="text-emerald-400 font-bold uppercase tracking-wider">
                        {type === "money" ? "COMPLETED" : "PICKUP RESERVED"}
                      </span>
                    </div>
                  </div>
                  
                  {type === "money" ? (
                    <p className="text-zinc-400 text-xs leading-relaxed text-center font-light">
                      A mock payment of <strong className="text-white">{formatCurrency(amount!)}</strong> has been subtracted from your starting dummy balance of $999M. You can track this and review your cumulative support stats anytime on your Dashboard.
                    </p>
                  ) : (
                    <p className="text-zinc-400 text-xs leading-relaxed text-center font-light">
                      Kindness logistics will dispatch <strong className="text-white">{successDetails.carrier}</strong> to pick up the <strong className="text-white">{qty} unit(s)</strong> of <strong className="text-white">{desc}</strong> on <strong className="text-white">{date}</strong> from your collection point. Use the tracking ID to monitor.
                    </p>
                  )}
                </CardContent>

                <CardFooter className="p-8 border-t border-white/5 flex flex-col sm:flex-row gap-3">
                  <Link href="/" className="w-full sm:w-1/2">
                    <Button variant="outline" className="w-full h-11 border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800/40 rounded-xl text-xs font-semibold">
                      Back to Home
                    </Button>
                  </Link>
                  <Link href="/impact" className="w-full sm:w-1/2">
                    <Button className="w-full h-11 bg-emerald-500 hover:bg-emerald-600 text-black font-bold rounded-xl text-xs flex items-center justify-center gap-1.5">
                      <Award className="w-4 h-4 text-black fill-black/10" />
                      View Impact Dashboard
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            </motion.div>
          )}

          {/* Step 4: Error Screen */}
          {step === "error" && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
            >
              <Card className="bg-[#0d0e12]/80 border-red-500/10 shadow-2xl rounded-2xl overflow-hidden">
                <CardHeader className="text-center p-8 pb-4">
                  <div className="w-14 h-14 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-4 text-red-400 animate-pulse">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <CardTitle className="text-xl font-bold text-white">
                    Simulated Transaction Failed
                  </CardTitle>
                  <CardDescription className="text-zinc-400 text-xs mt-1">
                    An error occurred while trying to process the request.
                  </CardDescription>
                </CardHeader>

                <CardContent className="px-8 py-4">
                  <div className="p-4 rounded-xl bg-red-500/5 border border-red-500/10 text-center text-xs text-red-400 leading-relaxed">
                    {errorMessage || "An unexpected error occurred during database commit operations. Please verify connectivity."}
                  </div>
                </CardContent>

                <CardFooter className="p-8 border-t border-white/5 flex gap-3">
                  <Button
                    variant="ghost"
                    onClick={() => router.back()}
                    className="w-1/2 h-11 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800/40 rounded-xl text-xs font-semibold"
                  >
                    Go Back
                  </Button>
                  <Button
                    onClick={handleStartCheckout}
                    className="w-1/2 h-11 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Retry Simulation
                  </Button>
                </CardFooter>
              </Card>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}

export default function DonateCheckoutPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#07080a] flex items-center justify-center text-zinc-500 font-mono text-xs">
        Initializing Secure Checkout Gateway...
      </div>
    }>
      <DonateCheckoutContent />
    </Suspense>
  );
}
