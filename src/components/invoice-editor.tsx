"use client";

import { useState, useEffect } from "react";
import { updateInvoice } from "@/app/actions/update-invoice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Save, Download, Trash2, Plus, Loader2, ArrowLeft, MessageCircle } from "lucide-react";
import Link from "next/link";
import { generateInvoicePDF } from "@/utils/pdf-generator";

interface InvoiceEditorProps {
    initialInvoice: any;
    user: any;
}

export function InvoiceEditor({ initialInvoice, user }: InvoiceEditorProps) {
    const [invoice, setInvoice] = useState(initialInvoice);
    const [items, setItems] = useState<any[]>(initialInvoice.items_json || []);
    const [isSaving, setIsSaving] = useState(false);
    const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

    const totalAmount = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const handleUpdate = async () => {
        setIsSaving(true);
        const updatedData = {
            customerName: invoice.customer_name,
            items: items,
            notes: invoice.notes,
            totalAmount: totalAmount,
        };

        const result = await updateInvoice(invoice.id, updatedData);

        if (result.success) {
            toast.success("Fatura güncellendi!");
            setInvoice({ ...invoice, total_amount: totalAmount, items_json: items });
        } else {
            toast.error(result.error);
        }
        setIsSaving(false);
    };

    const updateItem = (index: number, field: string, value: any) => {
        const newItems = [...items];
        newItems[index] = { ...newItems[index], [field]: value };
        setItems(newItems);
    };

    const removeItem = (index: number) => {
        setItems(items.filter((_, i) => i !== index));
    };

    const handleDownloadPDF = async () => {
        setIsGeneratingPDF(true);
        try {
            // PDF oluşturmayı biraz geciktirerek UI'ın render olmasını bekle (opsiyonel)
            await new Promise(resolve => setTimeout(resolve, 500));

            const currentInvoiceData = {
                ...invoice,
                items_json: items,
                total_amount: totalAmount
            };

            generateInvoicePDF(currentInvoiceData, user);
            toast.success("PDF başarıyla indirildi! 📄");
        } catch (e) {
            console.error(e);
            toast.error("PDF oluşturulurken bir hata oluştu.");
        } finally {
            setIsGeneratingPDF(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4 space-y-6">
            <Link href="/dashboard" className="flex items-center text-gray-500 hover:text-gray-900">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Kayda Dön
            </Link>

            <div className="flex justify-between items-center sm:flex-row flex-col gap-4">
                <h1 className="text-3xl font-bold text-gray-900">Fatura Detayı</h1>
                <div className="text-right">
                    <p className="text-sm text-gray-500">Toplam Tutar</p>
                    <p className="text-3xl font-bold text-blue-600">
                        {new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(totalAmount)}
                    </p>
                </div>
            </div>

            <Card>
                <CardHeader className="bg-gray-50/50 pb-4">
                    <CardTitle>Müşteri Bilgileri</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                    <div className="space-y-2">
                        <Label>Müşteri Adı / Ünvanı</Label>
                        <Input
                            value={invoice.customer_name}
                            onChange={(e) => setInvoice({ ...invoice, customer_name: e.target.value })}
                            className="text-lg h-12"
                        />
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className="bg-gray-50/50 pb-4 flex flex-row justify-between items-center">
                    <CardTitle>Hizmet & Ürünler</CardTitle>
                    <Button variant="outline" size="sm" onClick={() => setItems([...items, { description: "", quantity: 1, price: 0 }])}>
                        <Plus className="w-4 h-4 mr-2" /> Ekle
                    </Button>
                </CardHeader>
                <CardContent className="pt-6 space-y-4">
                    {items.map((item, index) => (
                        <div key={index} className="flex gap-2 items-end sm:flex-row flex-col bg-white p-2 rounded-lg border sm:border-0">
                            <div className="grid grid-cols-12 gap-2 w-full">
                                <div className="col-span-12 sm:col-span-6">
                                    <Label className="text-xs text-gray-500 sm:hidden">Hizmet</Label>
                                    <Input
                                        placeholder="Hizmet Adı"
                                        value={item.description}
                                        onChange={(e) => updateItem(index, "description", e.target.value)}
                                        className="h-12"
                                    />
                                </div>
                                <div className="col-span-4 sm:col-span-2">
                                    <Label className="text-xs text-gray-500 sm:hidden">Adet</Label>
                                    <Input
                                        type="number"
                                        placeholder="Adet"
                                        value={item.quantity}
                                        onChange={(e) => updateItem(index, "quantity", Number(e.target.value))}
                                        className="h-12"
                                    />
                                </div>
                                <div className="col-span-6 sm:col-span-3">
                                    <Label className="text-xs text-gray-500 sm:hidden">Fiyat</Label>
                                    <Input
                                        type="number"
                                        placeholder="Birim Fiyat"
                                        value={item.price}
                                        onChange={(e) => updateItem(index, "price", Number(e.target.value))}
                                        className="h-12"
                                    />
                                </div>
                                <div className="col-span-2 sm:col-span-1 flex justify-end">
                                    <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => removeItem(index)}>
                                        <Trash2 className="w-5 h-5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 sticky bottom-4 z-10">
                <Button
                    variant="secondary"
                    size="lg"
                    className="h-14 text-lg shadow-lg border-2 border-gray-200"
                    onClick={handleUpdate}
                    disabled={isSaving}
                >
                    {isSaving ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
                    Değişiklikleri Kaydet
                </Button>

                <Button
                    size="lg"
                    className="h-14 text-lg shadow-lg bg-green-600 hover:bg-green-700 text-white"
                    onClick={handleDownloadPDF}
                    disabled={isGeneratingPDF}
                >
                    {isGeneratingPDF ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Download className="mr-2 h-5 w-5" />}
                    {isGeneratingPDF ? "Hazırlanıyor..." : "PDF İNDİR"}
                </Button>

                <Button
                    size="lg"
                    className="h-14 text-lg shadow-lg bg-[#25D366] hover:bg-[#128C7E] text-white"
                    onClick={() => {
                        const message = `Sayın ${invoice.customer_name || 'Müşteri'}, işinize ait detaylar hazırdır. Toplam Tutar: ${totalAmount} TL. (Sesle Fatura ile hazırlandı)`;
                        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank');
                    }}
                >
                    <MessageCircle className="mr-2 h-6 w-6" />
                    WhatsApp
                </Button>
            </div>
        </div >
    );
}
