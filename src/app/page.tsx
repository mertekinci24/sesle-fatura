"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Mic, Share2, ShieldCheck, ArrowRight, Check, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function LandingPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const checkSession = async () => {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();
      setIsLoggedIn(!!session);

      // NOT: Landing page'i herkese açık tutuyoruz, redirect yapmıyoruz.
      // Ancak session varsa Navbar durumu değişiyor.
    };
    checkSession();
  }, []);

  const handleLogout = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsLoggedIn(false);
    router.refresh();
    router.push("/login");
  };

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900">
      {/* NAVBAR */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Mic className="w-6 h-6 text-blue-600" />
            <span className="font-bold text-xl tracking-tight">SesleFatura</span>
          </div>
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <>
                <Button asChild variant="ghost" className="text-slate-600">
                  <Link href="/dashboard">
                    <LayoutDashboard className="w-4 h-4 mr-2" />
                    Panel
                  </Link>
                </Button>
                <Button
                  variant="outline"
                  className="rounded-full border-red-200 text-red-600 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Çıkış Yap
                </Button>
              </>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-slate-600 hover:text-slate-900">
                  Giriş Yap
                </Link>
                <Button asChild className="bg-blue-600 hover:bg-blue-700 text-white rounded-full px-6">
                  <Link href="/login">Hemen Başla</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16 overflow-hidden">
        <div className="flex-1 space-y-8 text-center md:text-left">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1] text-slate-900">
            Konuşun, <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
              Faturanız Hazır Olsun.
            </span>
          </h1>
          <p className="text-lg md:text-xl text-slate-500 leading-relaxed max-w-lg mx-auto md:mx-0">
            Esnaflar ve KOBİ'ler için geliştirildi. Klavye kullanmadan, sadece sesinizle saniyeler içinde
            profesyonel teklif ve fatura oluşturun.
          </p>
          <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
            <Button asChild size="lg" className="h-12 px-8 text-lg rounded-full bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200">
              <Link href="/login">Ücretsiz Başla <ArrowRight className="ml-2 w-4 h-4" /></Link>
            </Button>
            <Button variant="outline" size="lg" className="h-12 px-8 text-lg rounded-full border-slate-200 text-slate-600 hover:bg-slate-50">
              Nasıl Çalışır?
            </Button>
          </div>
          <div className="pt-4 flex items-center justify-center md:justify-start gap-4 text-sm text-slate-500">
            <div className="flex -space-x-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center text-[10px] font-bold">
                  UI
                </div>
              ))}
            </div>
            <p>100+ Esnaf kullanıyor</p>
          </div>
        </div>

        {/* HERO IMAGE (MOCKUP) */}
        <div className="flex-1 relative w-full max-w-md md:max-w-full">
          <div className="absolute inset-0 bg-blue-100 rounded-full blur-3xl opacity-30 transform translate-x-10 translate-y-10"></div>
          <div className="relative z-10 transform rotate-[-6deg] hover:rotate-0 transition-transform duration-500 ease-out">
            {/* Mockup Container */}
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
              <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400"></div>
                  <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                  <div className="w-3 h-3 rounded-full bg-green-400"></div>
                </div>
                <div className="text-xs text-slate-400 font-mono">dashboard.voice-invoice.app</div>
              </div>
              <div className="p-6 space-y-6">
                {/* Fake UI Content */}
                <div className="h-32 bg-slate-50 rounded-xl border-dashed border-2 border-slate-200 flex items-center justify-center">
                  <Mic className="w-12 h-12 text-blue-500 opacity-50" />
                </div>
                <div className="space-y-3">
                  <div className="h-4 bg-slate-100 rounded w-3/4"></div>
                  <div className="h-4 bg-slate-100 rounded w-1/2"></div>
                </div>
                <div className="flex gap-3">
                  <div className="h-10 bg-blue-600 rounded-lg w-full"></div>
                  <div className="h-10 bg-slate-100 rounded-lg w-1/3"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES (BENTO GRID) */}
      <section className="py-20 bg-slate-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">İşinizi Ses Hızında Yönetin</h2>
            <p className="mt-4 text-slate-500">Teknoloji karmaşası yok. Sadece konuşun.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-8 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Mic className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold">Yapay Zeka Asistanı</h3>
                <p className="text-slate-500">Söylediğiniz karmaşık cümleleri anlar, ürünleri, miktarları ve fiyatları otomatik ayırır.</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-8 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <Share2 className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-xl font-bold">WhatsApp Entegrasyonu</h3>
                <p className="text-slate-500">Hazırladığınız teklif veya faturayı tek tıkla müşterinizin WhatsApp'ına gönderin.</p>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-8 space-y-4">
                <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center">
                  <ShieldCheck className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-xl font-bold">Yasal Uyumlu</h3>
                <p className="text-slate-500">Oluşturulan belgeler KDV ve genel toplam hesaplamalarıyla profesyonel standartlardadır.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900">Basit ve Şeffaf Fiyatlandırma</h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 items-center">
            {/* FREE PLAN */}
            <div className="p-8 bg-white rounded-3xl border border-slate-200 shadow-sm h-full flex flex-col">
              <h3 className="text-lg font-medium text-slate-500">Başlangıç</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-bold tracking-tight text-slate-900">₺0</span>
                <span className="text-lg text-slate-500 ml-1">/ay</span>
              </div>
              <p className="mt-4 text-slate-500 text-sm">Denemeniz için cömert bir başlangıç.</p>

              <ul className="mt-8 space-y-4 flex-1">
                <li className="flex items-center text-slate-600">
                  <Check className="w-5 h-5 text-green-500 mr-2" />
                  Ayda 3 Fatura Hakkı
                </li>
                <li className="flex items-center text-slate-600">
                  <Check className="w-5 h-5 text-green-500 mr-2" />
                  Temel Yapay Zeka Özellikleri
                </li>
                <li className="flex items-center text-slate-600">
                  <Check className="w-5 h-5 text-green-500 mr-2" />
                  PDF İndirme
                </li>
              </ul>

              <Button asChild variant="outline" className="w-full mt-8 rounded-full border-slate-300">
                <Link href="/login">Ücretsiz Başla</Link>
              </Button>
            </div>

            {/* PRO PLAN */}
            <div className="relative p-8 bg-slate-900 text-white rounded-3xl border border-slate-800 shadow-xl scale-105 h-full flex flex-col">
              <div className="absolute top-0 right-0 -mt-4 mr-4 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                EN POPÜLER
              </div>
              <h3 className="text-lg font-medium text-blue-200">Esnaf Pro</h3>
              <div className="mt-4 flex items-baseline">
                <span className="text-4xl font-bold tracking-tight text-white">₺29.90</span>
                <span className="text-lg text-slate-400 ml-1">/ay</span>
              </div>
              <p className="mt-4 text-slate-400 text-sm">İşini büyütenler için sınırsız güç.</p>

              <ul className="mt-8 space-y-4 flex-1">
                <li className="flex items-center text-slate-300">
                  <Check className="w-5 h-5 text-blue-400 mr-2" />
                  <span className="font-bold text-white">Sınırsız</span> Fatura Oluşturma
                </li>
                <li className="flex items-center text-slate-300">
                  <Check className="w-5 h-5 text-blue-400 mr-2" />
                  Öncelikli WhatsApp Destek
                </li>
                <li className="flex items-center text-slate-300">
                  <Check className="w-5 h-5 text-blue-400 mr-2" />
                  Erken Erişim Özellikleri
                </li>
              </ul>

              <Button asChild className="w-full mt-8 rounded-full bg-blue-600 hover:bg-blue-500 text-white border-0">
                <Link href="/login">Pro'ya Geç</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-100 py-12 text-center text-slate-400 text-sm">
        <p>&copy; {new Date().getFullYear()} SesleFatura. Tüm hakları saklıdır.</p>
      </footer>
    </div>
  );
}
