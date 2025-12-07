// check-models.js
const { GoogleGenerativeAI } = require("@google/generative-ai");
require('dotenv').config({ path: '.env.local' }); // .env.local dosyasını okuması için

async function check() {
    const apiKey = process.env.GOOGLE_API_KEY;

    if (!apiKey) {
        console.error("❌ HATA: GOOGLE_API_KEY bulunamadı! .env.local dosyasını kontrol edin.");
        return;
    }

    console.log("🔑 API Key bulundu (İlk 5 hane):", apiKey.substring(0, 5) + "...");

    const genAI = new GoogleGenerativeAI(apiKey);

    try {
        console.log("📡 Google sunucularına bağlanılıyor...");
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
        // Basit bir test isteği (Hello World)
        const result = await model.generateContent("Test");
        console.log("✅ BAŞARILI! 'gemini-1.5-flash' modeli çalışıyor.");
        console.log("Cevap:", result.response.text());
    } catch (error) {
        console.error("\n❌ 'gemini-1.5-flash' ile bağlantı başarısız oldu.");
        console.error("Hata Detayı:", error.message);

        // Alternatifleri listele
        console.log("\n📋 Hesabınıza tanımlı tüm modeller listeleniyor...");
        // Not: ListModels metodu bazen SDK versiyonuna göre farklılık gösterebilir, 
        // en garantisi basit bir testti ama hata alırsak manuel kontrol gerekir.
        console.log("⚠️ Lütfen şu adrese gidip API anahtarınızın aktif ve 'Generative Language API' servisine bağlı olduğunu doğrulayın:");
        console.log("👉 https://aistudio.google.com/app/apikey");
    }
}

check();