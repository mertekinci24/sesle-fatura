"use server";

import OpenAI from "openai";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

export async function generateInvoice(prevState: any, formData: FormData) {
    const audioFile = formData.get("audio") as File;

    if (!audioFile) {
        return { error: "Ses dosyası bulunamadı." };
    }

    try {
        // 1. Transcribe Audio (Whisper)
        // ==========================================
        console.log("🔊 Ses işleniyor...");
        const transcription = await openai.audio.transcriptions.create({
            file: audioFile,
            model: "whisper-1",
            language: "tr", // Türkçe'yi zorla
        });

        const transcribedText = transcription.text;
        console.log("📝 Metin:", transcribedText);

        if (!transcribedText || transcribedText.length < 5) {
            return { error: "Ses anlaşılamadı. Lütfen tekrar deneyin." };
        }

        // 2. Extract Data (GPT-4o-mini)
        // ==========================================
        console.log("🧠 Yapay zeka analiz ediyor...");
        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `Sen profesyonel bir muhasebe asistanısın. 
          Kullanıcının söylediği fatura detaylarını analiz et.
          
          Şu kurallara uy:
          1. Para birimi her zaman TRY (TL) varsayılacak.
          2. Adet belirtilmemişse 1 kabul et.
          3. Tarih bugün (${new Date().toLocaleDateString("tr-TR")}).
          
          Çıktıyı SADECE şu JSON formatında ver:
          {
            "customerName": "string (Müşteri adı veya 'Bilinmiyor')",
            "items": [
              { "description": "string (Ürün/Hizmet adı)", "quantity": number, "price": number }
            ],
            "totalAmount": number (Toplam tutar),
            "notes": "string (Varsa ek notlar)"
          }`
                },
                {
                    role: "user",
                    content: transcribedText,
                },
            ],
            response_format: { type: "json_object" },
        });

        const result = JSON.parse(completion.choices[0].message.content || "{}");
        console.log("📊 Analiz Sonucu:", result);

        // 3. Save to Supabase
        // ==========================================
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { error: "Oturum süresi dolmuş. Lütfen tekrar giriş yapın." };
        }

        // 0. Limit Kontrolü (Freemium Check)
        const { data: userProfile } = await supabase
            .from("users")
            .select("plan, invoice_count")
            .eq("id", user.id)
            .single();

        if (userProfile) {
            const plan = userProfile.plan || 'free';
            const count = userProfile.invoice_count || 0;
            if (plan === 'free' && count >= 3) {
                return { error: "LIMIT_REACHED" };
            }
        }

        const { data: invoice, error: dbError } = await supabase
            .from("invoices")
            .insert({
                user_id: user.id,
                customer_name: result.customerName || "İsimsiz Müşteri",
                total_amount: result.totalAmount || 0,
                items_json: result.items || [],
                notes: result.notes,
                status: "draft",
            })
            .select()
            .single();

        if (dbError) {
            console.error("DB Error:", dbError);
            return { error: "Veritabanına kaydedilemedi." };
        }

        // 4. Increment Count
        if (userProfile) {
            await supabase
                .from("users")
                .update({ invoice_count: (userProfile.invoice_count || 0) + 1 })
                .eq("id", user.id);
        }

        return { success: true, invoiceId: invoice.id };

    } catch (err: any) {
        console.error("AI Error:", err);
        return { error: "İşlem sırasında bir hata oluştu: " + err.message };
    }
}
