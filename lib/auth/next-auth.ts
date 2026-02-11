import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import GitHubProvider from "next-auth/providers/github";
import CredentialsProvider from "next-auth/providers/credentials";

// Check if OAuth credentials are placeholder or missing
const isDevMode = 
  process.env.GOOGLE_CLIENT_ID === "placeholder" ||
  process.env.GOOGLE_CLIENT_ID === "" ||
  !process.env.GOOGLE_CLIENT_ID ||
  process.env.GOOGLE_CLIENT_SECRET === "placeholder" ||
  process.env.GOOGLE_CLIENT_SECRET === "" ||
  !process.env.GOOGLE_CLIENT_SECRET;

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_ID || "",
      clientSecret: process.env.GITHUB_SECRET || "",
    }),
    ...(isDevMode ? [
      CredentialsProvider({
        id: "dev-guest",
        name: "Dev Guest",
        credentials: {},
        async authorize() {
          return {
            id: "dev-user-id-123",
            name: "Dev User",
            email: "dev-user@example.com",
            image: "https://via.placeholder.com/150",
          };
        },
      }),
    ] : []),
  ],
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt" as const,
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    async session({ token, session }) {
      if (token && session.user) {
        (session.user as any).id = token.sub || "";
        // Add missing properties in dev mode
        if (isDevMode) {
          session.user.email = session.user.email || "dev-user@example.com";
          session.user.name = session.user.name || "Dev User";
          session.user.image = session.user.image || "https://via.placeholder.com/150";
          (session.user as any).id = (session.user as any).id || "dev-user-id-123";
        }
      }
      return session;
    },
    async jwt({ token }) {
      // In dev mode, ensure sub exists
      if (isDevMode && !token.sub) {
        token.sub = "dev-user-id-123";
      }
      return token;
    },
    async signIn({ account, profile }) {
      // In dev mode, bypass all provider checks and return success
      if (isDevMode) {
        // For OAuth providers in dev mode, always succeed
        if (account?.provider === "google" || account?.provider === "github") {
          return true;
        }
      }
      
      // For real credentials, proceed normally
      return true;
    },
  },
};