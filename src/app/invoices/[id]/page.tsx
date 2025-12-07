import { createClient } from "@/utils/supabase/server";
import { InvoiceEditor } from "@/components/invoice-editor";
import { redirect } from "next/navigation";

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
    const invoiceId = (await params).id;
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: invoice, error } = await supabase
        .from("invoices")
        .select("*")
        .eq("id", invoiceId)
        .single();

    if (error || !invoice) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <h1 className="text-2xl font-bold mb-4">Fatura Bulunamadı</h1>
                <p className="text-gray-500">Bu fatura silinmiş veya erişim yetkiniz yok.</p>
            </div>
        );
    }

    // Kullanıcı bilgisini de (işletme adı için) client component'e gönderiyoruz
    const { data: userData } = await supabase
        .from("users")
        .select("*")
        .eq("id", user.id)
        .single();

    return (
        <main className="min-h-screen bg-gray-50 pb-20">
            <InvoiceEditor initialInvoice={invoice} user={userData} />
        </main>
    );
}
