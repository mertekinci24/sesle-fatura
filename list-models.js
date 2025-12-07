// list-models.js
require('dotenv').config({ path: '.env.local' });

async function listAllModels() {
    const apiKey = process.env.GOOGLE_API_KEY;

    if (!apiKey) {
        console.error("❌ HATA: API Key bulunamadı!");
        return;
    }

    console.log("📡 Google Sunucularından Model Listesi Çekiliyor...");

    // SDK yerine direkt REST API kullanıyoruz ki SDK sürüm hatalarını eleyelim
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    try {
        const response = await fetch(url);
        const data = await response.json();

        if (data.error) {
            console.error("\n❌ KRİTİK HATA:");
            console.error(data.error.message);
            return;
        }

        console.log("\n✅ ERİŞİM İZNİNİZ OLAN MODELLER:");
        console.log("==================================");

        let flashFound = false;

        if (data.models) {
            data.models.forEach(m => {
                // Sadece işimize yarayan 'generateContent' yeteneği olan modelleri filtrele
                if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes("generateContent")) {
                    const isFlash = m.name.includes("flash");
                    console.log(`📦 Model Adı: ${m.name}`);
                    console.log(`   Versiyon: ${m.version}`);
                    console.log(`   Yetenekler: ${m.supportedGenerationMethods.join(", ")}`);
                    console.log("----------------------------------");

                    if (isFlash) flashFound = true;
                }
            });
        }

        if (!flashFound) {
            console.log("\n⚠️ DİKKAT: Listenizde 'Flash' modeli GÖRÜNMÜYOR.");
            console.log("Çözüm: Google AI Studio'da yeni bir API Key oluşturmanız gerekebilir.");
        } else {
            console.log("\n🎉 MÜJDE: Flash modeli listede var! Yukarıdaki TAM İSMİ kopyalayıp koda yapıştıracağız.");
        }

    } catch (error) {
        console.error("Bağlantı hatası:", error);
    }
}

listAllModels();