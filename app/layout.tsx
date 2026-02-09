import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth/next-auth-provider";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "GymTracker - AI Workout Companion",
  description: "Track your workouts and get AI-powered insights",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className={`${inter.className} bg-black text-white`}>
        <AuthProvider>
          {children}
          <Toaster
            theme="dark"
            position="top-center"
            duration={3000}
            richColors
          />
        </AuthProvider>
      </body>
    </html>
  );
}