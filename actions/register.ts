"use server";

import clientPromise from "@/lib/database";
import { RegisterSchema } from "@/schemas/auth";
import bcrypt from "bcryptjs";
import { z } from "zod";

export async function registerUser(values: z.infer<typeof RegisterSchema>) {
  // Validate data with Zod again on the server
  const validatedFields = RegisterSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid registration data provided." };
  }

  const { name, email, password } = validatedFields.data;

  const client = await clientPromise;
  const db = client.db();

  // Check if user already exists
  const existingUser = await db.collection("users").findOne({ email });
  if (existingUser) {
    return { error: "Email is already in use!" };
  }

  // Hash the user's password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Insert user into MongoDB matching the schema the Auth.js Adapter expects
  await db.collection("users").insertOne({
    name,
    email,
    password: hashedPassword,
    createdAt: new Date(),
  });

  return { success: "Account created successfully!" };
}