"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function upgradePlan() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { success: false, error: "Kullanıcı bulunamadı" };
    }

    // Yapay gecikme (Ödeme simülasyonu)
    await new Promise((resolve) => setTimeout(resolve, 1000));

    const { error } = await supabase
        .from("users")
        .update({ plan: "pro" })
        .eq("id", user.id);

    if (error) {
        console.error("Upgrade error:", error);
        return { success: false, error: "Ödeme işlemi sırasında bir hata oluştu." };
    }

    revalidatePath("/dashboard");
    return { success: true };
}
