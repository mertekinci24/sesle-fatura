"use client";

import { useState, useEffect } from "react";
import { useAudioRecorder } from "@/hooks/use-audio-recorder";
import { generateInvoice } from "@/app/actions/generate-invoice";
import { upgradePlan } from "@/app/actions/upgrade-plan";
import { createClient } from "@/utils/supabase/client"; // Added import
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Mic, Square, Loader2, Sparkles, CheckCircle2, LogOut } from "lucide-react"; // Added LogOut

export default function DashboardPage() {
    const { isRecording, startRecording, stopRecording } = useAudioRecorder();
    const [isProcessing, setIsProcessing] = useState(false);
    const [showPaywall, setShowPaywall] = useState(false);
    const [isUpgrading, setIsUpgrading] = useState(false);
    const [userEmail, setUserEmail] = useState<string | null>(null); // Added state
    const router = useRouter();

    // Session Check
    useEffect(() => {
        const checkSession = async () => {
            const supabase = createClient();
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push("/login");
            } else {
                setUserEmail(user.email || null);
            }
        };
        checkSession();
    }, [router]);

    const handleLogout = async () => {
        const supabase = createClient();
        await supabase.auth.signOut();
        router.push("/login");
    };



    const handleMicClick = async () => {
        if (isRecording) {
            const blob = await stopRecording();
            if (blob) {
                handleUpload(blob);
            }
        } else {
            startRecording();
            toast.info("Dinliyorum... (Durdurmak için tekrar bas)");
        }
    };

    const handleUpload = async (blob: Blob) => {
        setIsProcessing(true);
        const formData = new FormData();
        // Blob'u File objesine çevir
        const file = new File([blob], "voice_note.webm", { type: "audio/webm" });
        formData.append("audio", file);

        try {
            const result = await generateInvoice(null, formData);

            if (result.error === "LIMIT_REACHED") {
                setShowPaywall(true);
            } else if (result.error) {
                toast.error(result.error);
            } else if (result.success && result.invoiceId) {
                toast.success("Fatura taslağı oluşturuldu! 🚀");
                router.push(`/invoices/${result.invoiceId}`);
            }
        } catch (e) {
            toast.error("Beklenmedik bir hata oluştu.");
        } finally {
            setIsProcessing(false);
        }
    };

    const handleUpgrade = async () => {
        setIsUpgrading(true);
        try {
            const result = await upgradePlan();
            if (result.success) {
                toast.success("Tebrikler! Pro pakete geçtiniz. 🎉");
                setShowPaywall(false);
            } else {
                toast.error(result.error || "Ödeme başarısız.");
            }
        } catch (e) {
            toast.error("Bir hata oluştu.");
        } finally {
            setIsUpgrading(false);
        }
    };

    return (
        <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex flex-col items-center justify-center p-4 relative">
            {/* HEADER */}
            <header className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-10">
                <div className="flex items-center gap-2">
                    <Mic className="w-6 h-6 text-blue-600" />
                    <span className="font-bold text-xl tracking-tight text-slate-900">SesleFatura</span>
                </div>
                <div className="flex items-center gap-4">
                    {userEmail && (
                        <span className="text-sm font-medium text-slate-500 hidden sm:block">
                            {userEmail}
                        </span>
                    )}
                    <Button
                        variant="ghost"
                        size="sm"
                        className="text-slate-500 hover:text-red-500 hover:bg-red-50"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Çıkış Yap
                    </Button>
                </div>
            </header>

            <div className="max-w-md w-full text-center space-y-8 mt-16">

                {/* Durum Metni */}
                <div className="h-12">
                    {isProcessing ? (
                        <div className="flex items-center justify-center gap-2 text-xl font-medium text-purple-600 animate-pulse">
                            <Loader2 className="w-6 h-6 animate-spin" />
                            Yapay Zeka Analiz Ediyor...
                        </div>
                    ) : isRecording ? (
                        <div className="text-2xl font-bold text-red-500 animate-pulse">
                            🔴 Kaydediliyor...
                        </div>
                    ) : (
                        <div className="text-xl font-medium text-gray-600">
                            Dokun ve Konuş
                        </div>
                    )}
                </div>

                {/* MİKROFON BUTONU */}
                <div className="relative group">
                    {/* Pulse Effect */}
                    {isRecording && (
                        <div className="absolute inset-0 bg-red-400 rounded-full animate-ping opacity-20 pointer-events-none"></div>
                    )}

                    <Button
                        onClick={handleMicClick}
                        disabled={isProcessing}
                        className={`
              w-48 h-48 rounded-full shadow-2xl transition-all duration-300 transform hover:scale-105
              ${isRecording
                                ? "bg-red-500 hover:bg-red-600 ring-4 ring-red-200"
                                : "bg-gradient-to-br from-blue-600 to-purple-600 hover:shadow-purple-500/50"
                            }
            `}
                    >
                        {isRecording ? (
                            <Square className="w-16 h-16 text-white fill-current" />
                        ) : (
                            <Mic className="w-20 h-20 text-white" />
                        )}
                    </Button>
                </div>

                {/* Yardımcı Metin */}
                <Card className="bg-white/80 backdrop-blur border-0 shadow-sm mt-8">
                    <CardContent className="p-4 text-sm text-gray-500">
                        <p className="mb-2">💡 <strong>İpucu:</strong> Şöyle söyleyebilirsin:</p>
                        <p className="italic text-gray-700">
                            "Ahmet Bey'e mutfak lavabosu tamiri için 500 lira, 2 tane musluk değişimi için
                            tanesi 250 liradan toplam 1000 lira fatura kes."
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* PAYWALL MODAL */}
            <Dialog open={showPaywall} onOpenChange={setShowPaywall}>
                <DialogContent className="sm:max-w-md bg-white">
                    <DialogHeader>
                        <DialogTitle className="text-center text-2xl font-bold text-gray-900 flex flex-col items-center gap-2">
                            <Sparkles className="w-12 h-12 text-yellow-500 fill-yellow-100" />
                            Kotanız Doldu 🎉
                        </DialogTitle>
                        <DialogDescription className="text-center text-gray-600 pt-2 text-lg">
                            Ücretsiz 3 fatura hakkınızı doldurdunuz. İşlerinizi büyütmek için Pro pakete geçin.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex flex-col gap-4 py-4">
                        <div className="flex items-center justify-between p-4 bg-blue-50 rounded-xl border border-blue-100">
                            <span className="font-semibold text-blue-900">Esnaf Pro Paketi</span>
                            <span className="font-bold text-2xl text-blue-700">₺29.90<span className="text-sm font-normal text-blue-500">/ay</span></span>
                        </div>
                        <ul className="space-y-2 px-2">
                            <li className="flex items-center text-sm text-gray-600">
                                <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                                Sınırsız Fatura
                            </li>
                            <li className="flex items-center text-sm text-gray-600">
                                <CheckCircle2 className="w-4 h-4 text-green-500 mr-2" />
                                Öncelikli Destek
                            </li>
                        </ul>
                    </div>

                    <DialogFooter className="sm:justify-center">
                        <Button
                            className="w-full h-12 text-lg bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg text-white font-bold"
                            onClick={handleUpgrade}
                            disabled={isUpgrading}
                        >
                            {isUpgrading ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Paket Yükseltiliyor...
                                </>
                            ) : (
                                "Sınırsıza Geç ve Devam Et"
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </main>
    );
}
