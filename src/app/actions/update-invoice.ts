"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";

export async function updateInvoice(
    invoiceId: string,
    data: {
        customerName: string;
        items: any[];
        notes?: string;
        totalAmount: number;
    }
) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return { error: "Yetkisiz işlem. Lütfen giriş yapın." };
    }

    try {
        const { error } = await supabase
            .from("invoices")
            .update({
                customer_name: data.customerName,
                items_json: data.items,
                notes: data.notes,
                total_amount: data.totalAmount,
                status: "draft" // Düzenlendiğinde hala taslak olarak kalabilir veya "hazır" yapılabilir
            })
            .eq("id", invoiceId)
            .eq("user_id", user.id); // Sadece kendi faturasını güncelleyebilir

        if (error) throw error;

        revalidatePath(`/invoices/${invoiceId}`);
        return { success: true };
    } catch (err: any) {
        console.error("Fatura güncellenemedi:", err);
        return { error: "Fatura güncellenirken bir hata oluştu." };
    }
}
