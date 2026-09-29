import { jsPDF } from "jspdf";

export function generateGSTInvoice(
  type: "Ticket" | "Sponsor" | "Vendor",
  details: {
    id: string;
    name: string;
    amount: number;
    date: string;
    gstNumber?: string;
    companyName?: string;
  }
) {
  const doc = new jsPDF();
  const gstRate = 0.18; // 18% GST
  const baseAmount = details.amount / (1 + gstRate);
  const taxAmount = details.amount - baseAmount;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("TAX INVOICE", 105, 20, { align: "center" });

  doc.setFontSize(12);
  doc.setFont("helvetica", "normal");
  doc.text(`Invoice Type: ${type} Purchase`, 20, 40);
  doc.text(`Invoice ID: INV-${details.id.substring(0, 8).toUpperCase()}`, 20, 50);
  doc.text(`Date: ${new Date(details.date).toLocaleDateString()}`, 20, 60);

  doc.text("Billed To:", 20, 80);
  doc.setFont("helvetica", "bold");
  doc.text(details.companyName || details.name, 20, 90);
  doc.setFont("helvetica", "normal");
  if (details.gstNumber) {
    doc.text(`GSTIN: ${details.gstNumber}`, 20, 100);
  }

  // Table header
  doc.setFillColor(240, 240, 240);
  doc.rect(20, 120, 170, 10, "F");
  doc.setFont("helvetica", "bold");
  doc.text("Description", 25, 127);
  doc.text("Amount (INR)", 160, 127);

  // Table content
  doc.setFont("helvetica", "normal");
  doc.text(`${type} Fee`, 25, 140);
  doc.text(baseAmount.toFixed(2), 160, 140);

  doc.text("GST (18%)", 25, 150);
  doc.text(taxAmount.toFixed(2), 160, 150);

  doc.line(20, 160, 190, 160);

  doc.setFont("helvetica", "bold");
  doc.text("Total", 25, 170);
  doc.text(details.amount.toFixed(2), 160, 170);

  doc.save(`Invoice_${details.id}.pdf`);
}
