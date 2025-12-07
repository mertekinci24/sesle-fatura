-- ============================================
-- SESLE FATURA OLUŞTUR - VERİTABANI ŞEMASI
-- ============================================
-- Bu SQL'i Supabase Dashboard > SQL Editor'e yapıştırın.
-- ============================================

-- 1. USERS TABLOSU (Auth ile Senkronize)
-- ============================================
CREATE TABLE IF NOT EXISTS public.users (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT NOT NULL,
  business_name TEXT,
  phone TEXT,
  logo_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Users tablosu için RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Kullanıcı sadece kendi profilini görebilir
CREATE POLICY "Kullanıcı kendi profilini görebilir" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Kullanıcı kendi profilini güncelleyebilir
CREATE POLICY "Kullanıcı kendi profilini güncelleyebilir" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- Yeni kullanıcı oluşturulabilir (trigger için gerekli)
CREATE POLICY "Servis yeni kullanıcı oluşturabilir" ON public.users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- ============================================
-- 2. AUTH TRIGGER (Otomatik User Profili)
-- ============================================
-- Yeni kayıt olunca users tablosuna otomatik satır ekler
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, business_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: auth.users'a yeni kayıt olunca çalışır
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- 3. INVOICES TABLOSU
-- ============================================
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT,
  customer_address TEXT,
  total_amount DECIMAL(12, 2) DEFAULT 0 NOT NULL,
  items_json JSONB DEFAULT '[]'::jsonb NOT NULL,
  notes TEXT,
  status TEXT DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'paid')),
  pdf_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
);

-- Invoices için index (performans)
CREATE INDEX IF NOT EXISTS idx_invoices_user_id ON public.invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_created_at ON public.invoices(created_at DESC);

-- Invoices tablosu için RLS
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Kullanıcı sadece kendi faturalarını görebilir
CREATE POLICY "Kullanıcı kendi faturalarını görebilir" ON public.invoices
  FOR SELECT USING (auth.uid() = user_id);

-- Kullanıcı kendi faturasını oluşturabilir
CREATE POLICY "Kullanıcı fatura oluşturabilir" ON public.invoices
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Kullanıcı kendi faturasını güncelleyebilir
CREATE POLICY "Kullanıcı kendi faturasını güncelleyebilir" ON public.invoices
  FOR UPDATE USING (auth.uid() = user_id);

-- Kullanıcı kendi faturasını silebilir
CREATE POLICY "Kullanıcı kendi faturasını silebilir" ON public.invoices
  FOR DELETE USING (auth.uid() = user_id);

-- ============================================
-- 4. UPDATED_AT TRIGGER (Otomatik Güncelleme)
-- ============================================
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Users tablosu için
DROP TRIGGER IF EXISTS update_users_updated_at ON public.users;
CREATE TRIGGER update_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Invoices tablosu için
DROP TRIGGER IF EXISTS update_invoices_updated_at ON public.invoices;
CREATE TRIGGER update_invoices_updated_at
  BEFORE UPDATE ON public.invoices
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- ============================================
-- KURULUM TAMAMLANDI ✅
-- ============================================
