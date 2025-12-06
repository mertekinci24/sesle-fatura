# TECHNICAL ARCHITECTURE

## Core Stack:
- Framework: Next.js 14 (App Router) + TypeScript
- Styling: Tailwind CSS + Shadcn/UI (Mobil Öncelikli)
- Backend: Next.js Server Actions
- Database: Supabase (PostgreSQL)
- Auth: Supabase Auth (Google Provider)
- AI: OpenAI (Whisper-1 + GPT-4o-mini) -> *Maliyet için Mini model kullanılacak.*
- PDF: react-pdf/renderer (Client side)

## Veritabanı Şeması:

### users
| Kolon | Tip | Açıklama |
|-------|-----|----------|
| id | uuid | Primary Key (Supabase Auth'dan) |
| email | text | Kullanıcı e-postası |
| business_name | text | İşletme adı |
| phone | text | Telefon numarası |
| logo_url | text | İşletme logosu URL'i |
| created_at | timestamptz | Oluşturulma tarihi |

### invoices
| Kolon | Tip | Açıklama |
|-------|-----|----------|
| id | uuid | Primary Key |
| user_id | uuid | Foreign Key -> users.id |
| customer_name | text | Müşteri adı |
| total_amount | decimal | Toplam tutar |
| items_json | jsonb | Fatura kalemleri (JSON) |
| created_at | timestamptz | Oluşturulma tarihi |
