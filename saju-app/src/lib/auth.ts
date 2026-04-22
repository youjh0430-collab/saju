/**
 * Role: NextAuth.js 인증 설정
 * Key Features: 구글 소셜 로그인, Supabase에 사용자 저장 (email natural key + google_id)
 * Dependencies: next-auth, @/lib/supabase-admin
 * Notes: Service role 클라이언트 사용 — RLS 우회하여 users 테이블에 저장
 */
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { getSupabaseAdmin } from "./supabase-admin";
import { getSupabase } from "./supabase";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      if (!user.email) return false;

      // service role 클라이언트로 users 테이블에 저장
      const supabaseAdmin = getSupabaseAdmin();
      const { error } = await supabaseAdmin
        .from("users")
        .upsert(
          {
            email: user.email,
            name: user.name,
            provider: "google",
            google_id: user.id,
          },
          { onConflict: "email" }
        );

      if (error) {
        console.error("사용자 저장 실패:", error);
        return false;
      }
      return true;
    },
    async jwt({ token, user }) {
      // 최초 로그인 시 DB에서 실제 uuid를 조회하여 토큰에 주입
      if (user?.email) {
        const supabase = getSupabase();
        const { data } = await supabase
          .from("users")
          .select("id")
          .eq("email", user.email)
          .single();
        if (data?.id) {
          token.dbUserId = data.id;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.dbUserId) {
        (session.user as { id?: string }).id = token.dbUserId as string;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
