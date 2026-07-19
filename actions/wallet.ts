"use server";

import { auth } from "@/auth";
import { getUserWallet } from "@/lib/db";

export async function fetchWalletBalance() {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: "Not authenticated", balance: 0 };
  }

  try {
    const balance = await getUserWallet(session.user.id);
    return { success: true, balance };
  } catch (error) {
    console.error("Failed to fetch wallet balance:", error);
    return { error: "Failed to fetch balance", balance: 0 };
  }
}
