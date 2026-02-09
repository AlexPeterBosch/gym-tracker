"use client";

import { signIn, useSession } from "next-auth/react";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Github, Chrome } from "lucide-react";
import Image from "next/image";

export default function LoginPage() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) {
      router.push("/dashboard");
    }
  }, [session, router]);

  if (session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <div className="w-24 h-24 bg-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6">
            <span className="text-4xl font-bold text-white">GT</span>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">
            GymTracker
          </h1>
          <p className="text-gray-400 text-lg">
            AI-powered workout tracking made simple
          </p>
        </div>

        <div className="bg-[#111111] border border-gray-800 rounded-xl p-8 space-y-6">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-semibold text-white">Get Started</h2>
            <p className="text-gray-400">
              Sign in to track your workouts and get AI-powered insights
            </p>
          </div>

          <div className="space-y-4">
            <button
              onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#111111] border border-gray-700 rounded-lg text-white hover:bg-gray-900 transition-colors"
            >
              <Chrome size={20} />
              <span>Continue with Google</span>
            </button>

            <button
              onClick={() => signIn("github", { callbackUrl: "/dashboard" })}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-[#111111] border border-gray-700 rounded-lg text-white hover:bg-gray-900 transition-colors"
            >
              <Github size={20} />
              <span>Continue with GitHub</span>
            </button>
          </div>

          <div className="text-center text-xs text-gray-500 pt-6 border-t border-gray-800">
            <p>By signing in, you agree to track your workouts responsibly</p>
          </div>
        </div>

        <div className="text-center text-gray-500 text-sm">
          <p>💪 Built for serious lifters</p>
          <p>📊 Track progress, get insights</p>
          <p>🎯 Achieve your fitness goals</p>
        </div>
      </div>
    </div>
  );
}