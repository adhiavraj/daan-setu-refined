"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LoginSchema } from "@/schemas/auth";

// shadcn/ui imports
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const registered = searchParams.get("registered");

  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [serverError, setServerError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setServerError("");

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    // Client-side Zod validation
    const validation = LoginSchema.safeParse(data);

    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      const fieldErrors: { [key: string]: string } = {};
      
      if (formattedErrors.email) fieldErrors.email = formattedErrors.email[0];
      if (formattedErrors.password) fieldErrors.password = formattedErrors.password[0];

      setErrors(fieldErrors);
      setIsLoading(false);
      return;
    }

    // Call Next-Auth signIn for Credentials
    const res = await signIn("credentials", {
      email: validation.data.email,
      password: validation.data.password,
      redirect: false, // Prevent Next-Auth's default redirect so we can handle errors gracefully
    });

    if (res?.error) {
      setServerError("Invalid email or password.");
      setIsLoading(false);
    } else if (res?.ok) {
      // Redirect back to original destination or home
      const callbackUrl = searchParams.get("callbackUrl") || "/";
      router.push(callbackUrl);
      router.refresh(); // Refresh to ensure session state updates across the app
    }
  };

  return (
    <div className="dark min-h-screen flex items-center justify-center bg-background p-4 text-foreground">
      <Card className="w-full max-w-md shadow-lg border-white/5 bg-[#0d0e12]">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight text-white">
            Welcome back
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {/* Show a success message if redirected from registration */}
          {registered && (
             <div className="mb-4 w-full rounded-md bg-emerald-500/15 p-3 text-sm text-emerald-400 text-center font-medium">
               Account created successfully! Please log in.
             </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-zinc-300">Email</Label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                placeholder="name@example.com" 
                disabled={isLoading}
                className="bg-zinc-900 border-white/5 focus-visible:ring-emerald-500/20 text-white rounded-xl"
              />
              {errors.email && (
                <p className="text-sm font-medium text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-zinc-300">Password</Label>
              </div>
              <Input 
                id="password" 
                name="password" 
                type="password" 
                placeholder="••••••••" 
                disabled={isLoading}
                className="bg-zinc-900 border-white/5 focus-visible:ring-emerald-500/20 text-white rounded-xl"
              />
              {errors.password && (
                <p className="text-sm font-medium text-destructive">{errors.password}</p>
              )}
            </div>

            <Button type="submit" className="w-full mt-2 bg-emerald-500 hover:bg-emerald-600 text-black font-semibold rounded-xl h-11" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <Separator className="bg-zinc-800" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-[#0d0e12] px-2 text-zinc-500">
                Or continue with
              </span>
            </div>
          </div>

          <Button 
            variant="outline" 
            type="button" 
            className="w-full h-11 border-zinc-800 hover:bg-zinc-800/40 text-zinc-300 rounded-xl"
            disabled={isLoading}
            onClick={() => signIn("google", { callbackUrl: searchParams.get("callbackUrl") || "/" })}
          >
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
              <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
            </svg>
            Google
          </Button>
        </CardContent>

        {serverError && (
          <div className="px-6 pb-4">
            <div className="w-full rounded-md bg-destructive/15 p-3 text-sm text-destructive text-center font-medium">
              {serverError}
            </div>
          </div>
        )}

        <CardFooter className="flex flex-col gap-2 border-t border-zinc-800 pt-4 text-center text-sm text-zinc-400">
           <p>
             Don&apos;t have an account?{" "}
             <Link href={`/register?callbackUrl=${encodeURIComponent(searchParams.get("callbackUrl") || "/")}`} className="font-semibold text-emerald-400 hover:underline">
               Sign up
             </Link>
           </p>
        </CardFooter>
      </Card>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#07080a] flex items-center justify-center text-zinc-500 font-mono text-xs">
        Loading Authentication Portal...
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}