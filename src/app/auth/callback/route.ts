import { createClient } from "@/utils/supabase/server";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url);
    const code = searchParams.get("code");
    const next = searchParams.get("next") ?? "/dashboard";

    console.log(`🔐 Auth Callback Hit. Code present: ${!!code}, Next: ${next}`);

    if (code) {
        const supabase = await createClient();
        console.log("🔄 Exchanging code for session...");
        const { error } = await supabase.auth.exchangeCodeForSession(code);

        if (error) {
            console.error("❌ Auth Exchange Error:", error.message);
            return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(error.message)}`);
        }

        if (!error) {
            const forwardedHost = request.headers.get("x-forwarded-host");
            const isLocalEnv = process.env.NODE_ENV === "development";

            if (isLocalEnv) {
                return NextResponse.redirect(`${origin}${next}`);
            } else if (forwardedHost) {
                return NextResponse.redirect(`https://${forwardedHost}${next}`);
            } else {
                return NextResponse.redirect(`${origin}${next}`);
            }
        }
    }

    // Auth hatası durumunda login sayfasına yönlendir
    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
