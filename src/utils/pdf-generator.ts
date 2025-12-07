import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Türkçe karakter desteği için roboto fontu base64 olarak eklenebilir
// Ancak dosya boyutu şişmemesi için şimdilik standart font kullanacağız
// ve Türkçe karakterleri manuel mapleyeceğiz (jspdf standart fontlarında ş,ğ,ı gibi harfler bozuk çıkabilir)
// Production'da özel font yüklenmeli: doc.addFileToVFS("MyFont.ttf", base64font);

const mapTurkishChars = (text: string) => {
    if (!text) return "";
    const map: Record<string, string> = {
        "ç": "c", "Ç": "C",
        "ğ": "g", "Ğ": "G",
        "ı": "i", "İ": "I",
        "ş": "s", "Ş": "S",
        "ü": "u", "Ü": "U",
        "ö": "o", "Ö": "O"
    };
    return text.replace(/[çÇğĞıİşŞüÜöÖ]/g, (match) => map[match] || match);
};

export const generateInvoicePDF = (invoice: any, user: any) => {
    const doc = new jsPDF();
    const currencyFormatter = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' });

    // 0. Calculations (VAT Logic)
    // ============================
    const grandTotal = invoice.total_amount;
    const subTotal = grandTotal / 1.2;
    const vatAmount = grandTotal - subTotal;

    // 1. Header
    // ============================
    doc.setFontSize(22);
    doc.setTextColor(37, 99, 235); // Blue
    doc.text("TEKLIF / IS EMRI", 195, 20, { align: "right" });

    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0); // Black
    doc.text(mapTurkishChars(user?.business_name || user?.email || "ISLETME ADI"), 14, 20);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(mapTurkishChars(user?.email || ""), 14, 26);
    doc.text(`Tarih: ${new Date(invoice.created_at).toLocaleDateString("tr-TR")}`, 14, 32);

    // 2. Customer Info
    // ============================
    doc.setDrawColor(200);
    doc.line(14, 40, 196, 40);

    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("SAYIN", 14, 50);

    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(mapTurkishChars(invoice.customer_name || "Musteri"), 14, 56);

    // 3. Items Table
    // ============================
    const tableData = invoice.items_json.map((item: any) => [
        mapTurkishChars(item.description),
        item.quantity,
        currencyFormatter.format(item.price),
        currencyFormatter.format(item.price * item.quantity)
    ]);

    autoTable(doc, {
        startY: 65,
        head: [["Urun / Hizmet", "Miktar", "Birim Fiyat", "Tutar"]],
        body: tableData,
        foot: [
            ["", "", "Ara Toplam", currencyFormatter.format(subTotal)],
            ["", "", "KDV (%20)", currencyFormatter.format(vatAmount)],
            ["", "", "GENEL TOPLAM", currencyFormatter.format(grandTotal)]
        ],
        theme: 'grid',
        headStyles: { fillColor: [37, 99, 235], textColor: 255 },
        footStyles: { fillColor: [240, 240, 240], textColor: 0, fontStyle: 'bold', halign: 'right' },
        columnStyles: {
            0: { cellWidth: 'auto' }, // Açıklama
            1: { cellWidth: 20, halign: 'center' }, // Miktar
            2: { cellWidth: 35, halign: 'right' }, // Birim Fiyat
            3: { cellWidth: 35, halign: 'right' }  // Tutar
        },
        styles: { font: "helvetica" } // Standart font
    });

    // 4. Disclaimer & Footer
    // ============================
    const pageHeight = doc.internal.pageSize.height;

    // Legal Warning
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(mapTurkishChars("Bu belge bilgilendirme amaclidir. Mali degeri yoktur ve resmi fatura yerine gecmez."), 105, pageHeight - 20, { align: "center" });

    // Viral Branding
    doc.setFontSize(10);
    doc.setTextColor(37, 99, 235);
    doc.text("Sesle Fatura Olustur ile yapildi", 105, pageHeight - 10, { align: "center" });

    // Save Flow
    doc.save(`teklif-${mapTurkishChars(invoice.customer_name).replace(/\s/g, "-")}.pdf`);
};
