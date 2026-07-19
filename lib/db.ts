import clientPromise from "./database";
import { ObjectId } from "mongodb";

export interface NGO {
  _id?: ObjectId | string;
  name: string;
  slug: string;
  description: string;
  image: string;
  category: string;
  location: string;
  impactNumber: string;
  impactLabel: string;
  acceptedDonations: string; // comma-separated e.g. "money,food"
  verified: boolean;
}

export interface Donation {
  _id?: ObjectId | string;
  userId: string;
  ngoId: string;
  ngoName: string;
  ngoSlug: string;
  type: "money" | "food" | "clothes" | "essentials";
  amount?: number; // for money
  details?: {
    quantity?: number;
    description?: string;
    pickupAddress?: string;
    pickupDate?: string;
    trackingId?: string;
    carrier?: string;
  };
  createdAt: Date;
}

export interface User {
  _id: ObjectId | string;
  name: string;
  email: string;
  image?: string;
  walletBalance?: number;
  createdAt: Date;
}

const SEED_NGOS: Omit<NGO, "_id">[] = [
  {
    name: "Akshaya Patra Foundation",
    slug: "akshaya-patra-foundation",
    description: "Providing mid-day meals to over 1.8 million children across India daily.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800",
    category: "hunger",
    location: "Bengaluru, India",
    impactNumber: "1.8M+",
    impactLabel: "children fed daily",
    acceptedDonations: "money,food",
    verified: true,
  },
  {
    name: "Pratham Education",
    slug: "pratham-education",
    description: "Improving quality of education and literacy for underprivileged children.",
    image: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800",
    category: "education",
    location: "Mumbai, India",
    impactNumber: "50M+",
    impactLabel: "children educated",
    acceptedDonations: "money,essentials",
    verified: true,
  },
  {
    name: "Goonj",
    slug: "goonj",
    description: "Channeling urban surplus materials to satisfy rural and disaster needs.",
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?w=800",
    category: "women",
    location: "New Delhi, India",
    impactNumber: "25L+",
    impactLabel: "families supported",
    acceptedDonations: "clothes,essentials",
    verified: true,
  },
  {
    name: "Smile Foundation",
    slug: "smile-foundation",
    description: "Empowering underprivileged children, youth, and women through education and healthcare.",
    image: "https://images.unsplash.com/photo-1509099836639-18ba1795216d?w=800",
    category: "children",
    location: "New Delhi, India",
    impactNumber: "15L+",
    impactLabel: "lives transformed",
    acceptedDonations: "money,food,clothes,essentials",
    verified: true,
  },
  {
    name: "CRY - Child Rights",
    slug: "cry-child-rights",
    description: "Ensuring happier, healthier childhoods by protecting child rights and preventing labor.",
    image: "https://images.unsplash.com/photo-1689489608032-fd422d5a43ab?w=800",
    category: "children",
    location: "Mumbai, India",
    impactNumber: "30L+",
    impactLabel: "children reached",
    acceptedDonations: "money,essentials",
    verified: true,
  },
  {
    name: "Wildlife SOS",
    slug: "wildlife-sos",
    description: "Protecting India's rich wildlife heritage through active rescue and rehabilitation operations.",
    image: "https://images.unsplash.com/photo-1591332731494-98b48853a079?w=800",
    category: "environment",
    location: "Agra, India",
    impactNumber: "5,000+",
    impactLabel: "animals rescued",
    acceptedDonations: "money",
    verified: true,
  },
];

export async function getDb() {
  const client = await clientPromise;
  return client.db();
}

// 1. Fetch all NGOs, seed if empty
export async function getNgos(): Promise<NGO[]> {
  const db = await getDb();
  const count = await db.collection("ngos").countDocuments();
  if (count === 0) {
    await db.collection("ngos").insertMany(SEED_NGOS);
  }
  const ngos = await db.collection("ngos").find({}).toArray();
  return ngos.map((ngo) => ({
    ...ngo,
    _id: ngo._id.toString(),
  })) as unknown as NGO[];
}

// 2. Fetch single NGO by slug
export async function getNgoBySlug(slug: string): Promise<NGO | null> {
  const db = await getDb();
  // Ensure we seed if it was empty
  const count = await db.collection("ngos").countDocuments();
  if (count === 0) {
    await db.collection("ngos").insertMany(SEED_NGOS);
  }
  const ngo = await db.collection("ngos").findOne({ slug });
  if (!ngo) return null;
  return {
    ...ngo,
    _id: ngo._id.toString(),
  } as unknown as NGO;
}

// 3. User Wallet helpers
export async function getUserWallet(userId: string): Promise<number> {
  const db = await getDb();
  let userObjectId: ObjectId | string = userId;
  try {
    userObjectId = new ObjectId(userId);
  } catch (e) {
    // Keep as string if it is not a valid ObjectId (e.g. mock accounts or special IDs)
  }

  const user = await db.collection("users").findOne({ _id: userObjectId as any });
  if (!user) {
    return 0;
  }

  if (user.walletBalance === undefined) {
    // Set default wallet balance of 999999999
    await db.collection("users").updateOne(
      { _id: userObjectId as any },
      { $set: { walletBalance: 999999999 } }
    );
    return 999999999;
  }

  return user.walletBalance;
}

export async function deductUserWallet(userId: string, amount: number): Promise<boolean> {
  const db = await getDb();
  let userObjectId: ObjectId | string = userId;
  try {
    userObjectId = new ObjectId(userId);
  } catch (e) {
    // Keep as string
  }

  const balance = await getUserWallet(userId);
  if (balance < amount) {
    return false;
  }

  const newBalance = balance - amount;
  const result = await db.collection("users").updateOne(
    { _id: userObjectId as any },
    { $set: { walletBalance: newBalance } }
  );

  return result.modifiedCount > 0;
}

// 4. Donations helpers
export async function createDonation(donation: Omit<Donation, "_id" | "createdAt">): Promise<string> {
  const db = await getDb();
  const result = await db.collection("donations").insertOne({
    ...donation,
    createdAt: new Date(),
  });
  return result.insertedId.toString();
}

export async function getUserDonations(userId: string): Promise<Donation[]> {
  const db = await getDb();
  const donations = await db.collection("donations")
    .find({ userId })
    .sort({ createdAt: -1 })
    .toArray();
  
  return donations.map((d) => ({
    ...d,
    _id: d._id.toString(),
  })) as unknown as Donation[];
}
