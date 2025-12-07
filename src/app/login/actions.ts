"use server";

import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

export async function loginWithGoogle() {
    const supabase = await createClient();

    // Enterprise Validasyon: Base URL belirleme
    function getBaseUrl() {
        if (process.env.NEXT_PUBLIC_APP_URL) return process.env.NEXT_PUBLIC_APP_URL;
        if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
        return "http://localhost:3000";
    }

    const origin = getBaseUrl();
    console.log("🔐 Login initiated. Callback URL:", `${origin}/auth/callback`);

    let redirectUrl = null;

    try {
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${origin}/auth/callback`,
                queryParams: {
                    access_type: "offline",
                    prompt: "consent",
                },
            },
        });

        if (error) {
            console.error("❌ Google login internal error:", error.message);
            // Catch error but handle redirect outside
            return redirect(`/login?error=${encodeURIComponent(error.message)}`);
        }

        if (data.url) {
            redirectUrl = data.url;
        }

    } catch (err: any) {
        // NEXT_REDIRECT hatası normal akışın bir parçasıdır, hata olarak yakalanmamalıdır.
        if (err.message === "NEXT_REDIRECT" || err.digest === "NEXT_REDIRECT") {
            throw err;
        }

        console.error("❌ Unexpected login error:", err);
        return redirect("/login?error=unexpected_error");
    }

    if (redirectUrl) {
        redirect(redirectUrl);
    }
}

export async function logout() {
    const supabase = await createClient();
    await supabase.auth.signOut();
    return redirect("/login");
}
