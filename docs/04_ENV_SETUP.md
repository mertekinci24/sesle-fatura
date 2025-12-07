# Ortam Değişkenleri Şablonu

Bu dosyayı `.env.local` olarak kopyalayın ve değerleri doldurun.

## Gerekli Değişkenler

```env
# ========================================
# Supabase Configuration
# ========================================
# Supabase Dashboard > Settings > API'den alınacak
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key

# ========================================
# OpenAI Configuration
# ========================================
# https://platform.openai.com/api-keys adresinden alınacak
OPENAI_API_KEY=sk-your-openai-api-key

# ========================================
# App Configuration
# ========================================
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Değerleri Nereden Alacaksınız?

### Supabase
1. [Supabase Dashboard](https://supabase.com/dashboard) adresine gidin
2. Projenizi seçin (veya yeni oluşturun)
3. Settings > API bölümüne gidin
4. `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
5. `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### OpenAI
1. [OpenAI Platform](https://platform.openai.com/api-keys) adresine gidin
2. Yeni API Key oluşturun
3. Key'i `OPENAI_API_KEY` değişkenine yapıştırın
