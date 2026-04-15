/**
 * Role: NextAuth.js 인증 설정
 * Key Features: 구글 소셜 로그인, Supabase에 사용자 정보 저장
 * Dependencies: next-auth, @/lib/supabase
 */
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { supabase } from "./supabase";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      // Supabase에 사용자 upsert
      const { error } = await supabase
        .from("users")
        .upsert(
          {
            id: user.id,
            email: user.email,
            name: user.name,
            provider: "google",
          },
          { onConflict: "id" }
        );

      if (error) {
        console.error("사용자 저장 실패:", error);
        return false;
      }
      return true;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { id?: string }).id = token.sub;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
