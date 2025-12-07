"use server";

import { GoogleGenerativeAI, SchemaType, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";
import { createClient } from "@/utils/supabase/server";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

// --- CONFIGURATION CONSTANTS ---

const SAFETY_SETTINGS = [
    {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
    {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
    {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
    {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
    },
];

// Schema definition (Cast to any to avoid strict TS recursive type issues during build)
const INVOICE_SCHEMA: any = {
    type: SchemaType.OBJECT,
    properties: {
        customerName: { type: SchemaType.STRING, description: "Müşteri adı veya 'Bilinmiyor'" },
        items: {
            type: SchemaType.ARRAY,
            items: {
                type: SchemaType.OBJECT,
                properties: {
                    description: { type: SchemaType.STRING },
                    quantity: { type: SchemaType.NUMBER },
                    price: { type: SchemaType.NUMBER },
                },
                required: ["description", "quantity", "price"]
            }
        },
        totalAmount: { type: SchemaType.NUMBER },
        notes: { type: SchemaType.STRING },
    },
    required: ["customerName", "items", "totalAmount"]
};

// --- HELPER FUNCTIONS ---

async function callGemini(modelName: string, base64Audio: string, mimeType: string) {
    const model = genAI.getGenerativeModel({
        model: modelName,
        safetySettings: SAFETY_SETTINGS,
        generationConfig: {
            responseMimeType: "application/json",
            responseSchema: INVOICE_SCHEMA
        },
    });

    return await model.generateContent([
        "Sen uzman bir muhasebe asistanısın. Gönderilen ses kaydındaki Türkçe konuşmayı dinle. Alıcı ismi, satılan ürünler/hizmetler (adet, birim fiyat) ve toplam tutarı çıkar. Para birimi varsayılan olarak TRY'dir. Eğer adet söylenmediyse 1 kabul et. Tarih bugündür. Eğer konuşmadan net bir fatura çıkaramıyorsan, uydurma veri girme. customerName alanını 'ERROR_NO_DATA' olarak set et.",
        {
            inlineData: {
                mimeType: mimeType,
                data: base64Audio
            }
        }
    ]);
}

async function tryGenerateWithFallback(base64Audio: string, mimeType: string) {
    // PRIMARY: 'gemini-flash-latest' (Listede kesin var, stabil ve hızlı)
    const PRIMARY_MODEL = "models/gemini-flash-latest";
    // SECONDARY: 'gemini-2.0-flash' (Listede var, güçlü ama kota sorunu olabilir, yedek kalsın)
    const SECONDARY_MODEL = "models/gemini-2.0-flash";

    console.log(`⚡ Attempting Primary Model: ${PRIMARY_MODEL}...`);
    try {
        const result = await callGemini(PRIMARY_MODEL, base64Audio, mimeType);
        console.log(`✅ Success using: ${PRIMARY_MODEL}`);
        return result;
    } catch (error: any) {
        // Check for overload/availability errors
        const errorMessage = error.message || "";
        const isOverloaded = errorMessage.includes("429") ||
            errorMessage.includes("503") ||
            errorMessage.includes("Overloaded");

        if (isOverloaded) {
            console.warn(`⚠️ Primary model busy (${errorMessage}). Switching to Backup: ${SECONDARY_MODEL}...`);
            try {
                const result = await callGemini(SECONDARY_MODEL, base64Audio, mimeType);
                console.log(`✅ Success using Backup: ${SECONDARY_MODEL}`);
                return result;
            } catch (backupError: any) {
                console.error(`❌ Backup model also failed:`, backupError);
                throw new Error("Sistem şu an çok yoğun. Lütfen 10 saniye bekleyip tekrar deneyin.");
            }
        } else {
            // Rethrow non-transient errors (like Safety Block or Invalid Key)
            throw error;
        }
    }
}

// --- MAIN ACTION ---

export async function generateInvoice(prevState: { error?: string; success?: boolean; invoiceId?: string } | null, formData: FormData) {
    const audioFile = formData.get("audio") as File;

    if (!audioFile || audioFile.size < 1024) {
        return { error: "Ses dosyası çok kısa veya boş. Lütfen tekrar konuşun." };
    }

    try {
        console.log("🔊 Ses dosyası Gemini'ye hazırlanıyor...");

        // 1. Audio Buffer Dönüşümü
        const arrayBuffer = await audioFile.arrayBuffer();
        const base64Audio = Buffer.from(arrayBuffer).toString("base64");

        // DEBUG: MimeType & Base64 Check
        const mimeType = audioFile.type || "audio/webm";
        console.log(`🔍 [DEBUG] Audio File: Size=${audioFile.size}, Type=${audioFile.type}, FallbackMime=${mimeType}`);
        console.log(`🔍 [DEBUG] Base64 Preview: ${base64Audio.substring(0, 50)}...`);

        // 2. Fallback Stratejisi ile Üretim
        const result = await tryGenerateWithFallback(base64Audio, mimeType);

        const responseText = result.response.text();
        console.log("📊 [DEBUG] RAW Gemini Response:", responseText);

        let invoiceData;
        try {
            invoiceData = JSON.parse(responseText);
        } catch (e) {
            console.error("JSON Parse Error:", e);
            return { error: "Yapay zeka yanıtı okunamadı (JSON Parse Hatası)." };
        }

        // 2.1 SEMANTIC VALIDATION (Debugging Mode)
        // Gemini 'uydurma' veri dönmüşse veya boş fatura üretmişse engelle.
        if (
            invoiceData.customerName === "ERROR_NO_DATA" ||
            (invoiceData.totalAmount === 0 && (!invoiceData.items || invoiceData.items.length === 0))
        ) {
            console.warn("⚠️ Semantic Validation Failed:", invoiceData);
            return {
                error: `Validasyon Reddedildi: Tutar=${invoiceData.totalAmount}, İsim=${invoiceData.customerName}, Kalem Sayısı=${invoiceData.items?.length}`
            };
        }

        // 3. Supabase Kayıt & Freemium Kontrolü
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return { error: "Oturum süresi dolmuş. Lütfen tekrar giriş yapın." };
        }

        // Limit Kontrolü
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

        // Kayıt
        const { data: invoice, error: dbError } = await supabase
            .from("invoices")
            .insert({
                user_id: user.id,
                customer_name: invoiceData.customerName || "İsimsiz Müşteri",
                total_amount: invoiceData.totalAmount || 0,
                items_json: invoiceData.items || [],
                notes: invoiceData.notes || "",
                status: "draft",
            })
            .select()
            .single();

        if (dbError) {
            console.error("DB Error:", dbError);
            return { error: "Veritabanına kaydedilemedi." };
        }

        // Sayaç Artır
        if (userProfile) {
            await supabase
                .from("users")
                .update({ invoice_count: (userProfile.invoice_count || 0) + 1 })
                .eq("id", user.id);
        }

        return { success: true, invoiceId: invoice.id };

    } catch (err: any) {
        console.error("Gemini AI Error:", err);
        // User-friendly error message
        let userMessage = "Yapay zeka servisinde hata oluştu.";
        if (err.message && err.message.includes("Sistem şu an çok yoğun")) {
            userMessage = err.message;
        }
        return { error: userMessage + " (" + (err.message || "Bilinmiyor") + ")" };
    }
}
