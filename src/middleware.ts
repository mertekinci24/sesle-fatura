import { type NextRequest } from "next/server";
import { updateSession } from "@/utils/supabase/middleware";

export async function middleware(request: NextRequest) {
    // Supabase auth session güncellemesi (Cookie yenileme)
    return await updateSession(request);
}

export const config = {
    matcher: [
        /*
         * Aşağıdaki yollar HARİÇ tüm request'lerde middleware çalışsın:
         * 1. _next/static (static files)
         * 2. _next/image (image optimization files)
         * 3. favicon.ico (favicon file)
         * 4. .svg, .png, .jpg, .jpeg, .gif, .webp uzantılı dosyalar
         */
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
    ],
};