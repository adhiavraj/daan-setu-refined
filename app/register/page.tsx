"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RegisterSchema } from "@/schemas/auth";
import { registerUser } from "@/actions/register";
import { signIn } from "next-auth/react";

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


export default function RegisterPage() {
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [serverMessage, setServerMessage] = useState({ error: "", success: "" });
  const [isLoading, setIsLoading] = useState(false);

  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setErrors({});
    setServerMessage({ error: "", success: "" });

    const formData = new FormData(e.currentTarget);
    const data = Object.fromEntries(formData.entries());

    const validation = RegisterSchema.safeParse(data);

    if (!validation.success) {
      const formattedErrors = validation.error.flatten().fieldErrors;
      const fieldErrors: { [key: string]: string } = {};
      
      if (formattedErrors.name) fieldErrors.name = formattedErrors.name[0];
      if (formattedErrors.email) fieldErrors.email = formattedErrors.email[0];
      if (formattedErrors.password) fieldErrors.password = formattedErrors.password[0];

      setErrors(fieldErrors);
      setIsLoading(false);
      return;
    }

    const res = await registerUser(validation.data);
    if (res.error) {
      setServerMessage({ error: res.error, success: "" });
      setIsLoading(false);
    } else {
      router.push("/login?registered=true");
    }
    
    setIsLoading(false);
  };

  return (
    // The "dark" class forces the shadcn dark theme variables. 
    // "bg-background" and "text-foreground" apply the dark colors.
    <div className="dark min-h-screen flex items-center justify-center bg-background p-4 text-foreground">
      <Card className="w-full max-w-md shadow-lg">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">
            Create an Account
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Enter your details below to get started
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Name</Label>
              <Input 
                id="name" 
                name="name" 
                type="text" 
                placeholder="John Doe" 
                disabled={isLoading}
              />
              {errors.name && (
                <p className="text-sm font-medium text-destructive">{errors.name}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email">Email</Label>
              <Input 
                id="email" 
                name="email" 
                type="email" 
                placeholder="name@example.com" 
                disabled={isLoading}
              />
              {errors.email && (
                <p className="text-sm font-medium text-destructive">{errors.email}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                name="password" 
                type="password" 
                placeholder="••••••••" 
                disabled={isLoading}
              />
              {errors.password && (
                <p className="text-sm font-medium text-destructive">{errors.password}</p>
              )}
            </div>

            <Button type="submit" className="w-full mt-2" disabled={isLoading}>
              {isLoading ? "Creating account..." : "Register"}
            </Button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <Separator />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>

          <Button 
            variant="outline" 
            type="button" 
            className="w-full"
            disabled={isLoading}
            onClick={() => signIn("google", { redirectTo: "/" })}
          >
            {/* Simple Google SVG Icon */}
            <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
              <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
            </svg>
            Google
          </Button>
        </CardContent>

        {/* Server Response Messages Container */}
        {(serverMessage.error || serverMessage.success) && (
          <CardFooter>
            {serverMessage.error && (
              <div className="w-full rounded-md bg-destructive/15 p-3 text-sm text-destructive text-center font-medium">
                {serverMessage.error}
              </div>
            )}
            {serverMessage.success && (
              <div className="w-full rounded-md bg-emerald-500/15 p-3 text-sm text-emerald-500 text-center font-medium">
                {serverMessage.success}
              </div>
            )}
          </CardFooter>
        )}
      </Card>
    </div>
  );
}