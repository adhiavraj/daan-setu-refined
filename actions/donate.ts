"use server";

import { auth } from "@/auth";
import { getNgoBySlug, getUserWallet, deductUserWallet, createDonation, Donation } from "@/lib/db";

interface DonateParams {
  ngoSlug: string;
  type: "money" | "food" | "clothes" | "essentials";
  amount?: number;
  qty?: number;
  desc?: string;
  address?: string;
  date?: string;
}

export async function processDonation(params: DonateParams) {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Authentication required to donate." };
  }

  const { ngoSlug, type, amount, qty, desc, address, date } = params;

  // 1. Fetch NGO
  const ngo = await getNgoBySlug(ngoSlug);
  if (!ngo) {
    return { error: "Target NGO not found." };
  }

  const userId = session.user.id;

  // 2. Handle money donation (wallet deduction)
  if (type === "money") {
    if (!amount || amount <= 0) {
      return { error: "Invalid donation amount." };
    }

    const balance = await getUserWallet(userId);
    if (balance < amount) {
      return { error: `Insufficient wallet balance. You have $${balance.toLocaleString()} but tried to donate $${amount.toLocaleString()}.` };
    }

    const deducted = await deductUserWallet(userId, amount);
    if (!deducted) {
      return { error: "Failed to process wallet transaction." };
    }

    // 3. Create Donation record
    await createDonation({
      userId,
      ngoId: ngo._id ? ngo._id.toString() : "",
      ngoName: ngo.name,
      ngoSlug: ngo.slug,
      type: "money",
      amount,
    });

    return { success: true, balance: balance - amount };
  } 
  
  // 4. Handle item donations (shipping courier logistics)
  else {
    if (!desc || !qty || !address || !date) {
      return { error: "Missing required item shipment details." };
    }

    const trackingId = "DS-" + Math.floor(100000 + Math.random() * 900000);
    const carriers = ["Daan Setu Express", "Kindness Logistics", "NGO Direct Courier"];
    const carrier = carriers[Math.floor(Math.random() * carriers.length)];

    await createDonation({
      userId,
      ngoId: ngo._id ? ngo._id.toString() : "",
      ngoName: ngo.name,
      ngoSlug: ngo.slug,
      type,
      details: {
        quantity: qty,
        description: desc,
        pickupAddress: address,
        pickupDate: date,
        trackingId,
        carrier,
      },
    });

    return { success: true, trackingId, carrier };
  }
}
