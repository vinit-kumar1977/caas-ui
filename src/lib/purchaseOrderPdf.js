import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDateTime, formatDisplayDate } from "@/lib/date";
import { formatQuantity } from "@/lib/inventory";
import { docStatusLabel } from "@/config/constants/purchasing.constants";
import { documentTotals, formatAmount, lineItemLabel, lineUnit, poLineCalc, toNumber } from "@/lib/purchasing";

/**
 * Printable purchase order to send to the supplier.
 * `supplier` / `warehouse` are the full records (embedded on the PO or looked up by the page).
 */
export const downloadPurchaseOrderPdf = (po, { itemLookup, supplier, warehouse }) => {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("PURCHASE ORDER", margin, 56);
  doc.setFontSize(12);
  doc.text(po.poNumber || "", pageWidth - margin, 56, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(
    `Status: ${docStatusLabel(po.status)}   ·   Date: ${formatDisplayDate(po.orderDate || po.createdAt)}`,
    margin,
    74
  );

  const block = (title, lines, x, y) => {
    doc.setTextColor(120);
    doc.setFont("helvetica", "bold");
    doc.text(title.toUpperCase(), x, y);
    doc.setTextColor(30);
    doc.setFont("helvetica", "normal");
    lines.filter(Boolean).forEach((line, index) => doc.text(String(line), x, y + 14 + index * 12, { maxWidth: 240 }));
  };

  block(
    "Supplier",
    [supplier?.name, supplier?.code, supplier?.contactPerson, supplier?.phone, supplier?.email, supplier?.taxNumber && `Tax: ${supplier.taxNumber}`, supplier?.address],
    margin,
    104
  );
  block(
    "Deliver to",
    [warehouse?.name, warehouse?.code, warehouse?.address, po.expectedDeliveryDate && `Expected: ${formatDisplayDate(po.expectedDeliveryDate)}`],
    pageWidth / 2 + 10,
    104
  );

  const items = po.items ?? [];
  autoTable(doc, {
    startY: 210,
    margin: { left: margin, right: margin },
    head: [["#", "Item", "Qty", "Unit Price", "Disc", "Tax %", "Charges", "Amount"]],
    body: items.map((line, index) => {
      const calc = poLineCalc(line);
      return [
        index + 1,
        lineItemLabel(line, itemLookup),
        `${formatQuantity(line.orderedQuantity)} ${lineUnit(line, itemLookup)}`.trim(),
        formatAmount(line.unitPrice),
        formatAmount(line.discountAmount ?? calc.discount),
        line.gstApplicable === false ? "-" : formatQuantity(toNumber(line.taxPercent)),
        formatAmount(calc.charges),
        formatAmount(line.totalAmount ?? calc.total),
      ];
    }),
    styles: { fontSize: 9, cellPadding: 5 },
    headStyles: { fillColor: [30, 41, 59] },
    columnStyles: {
      0: { cellWidth: 24 },
      2: { halign: "right" },
      3: { halign: "right" },
      4: { halign: "right" },
      5: { halign: "right" },
      6: { halign: "right" },
      7: { halign: "right" },
    },
  });

  const totals = documentTotals(po);
  let y = doc.lastAutoTable.finalY + 20;
  [
    ["Subtotal (after discount)", formatAmount(totals.subTotal)],
    ["Discount", formatAmount(totals.discountTotal)],
    ["Tax", formatAmount(totals.taxTotal)],
    ["Freight / Load / Others", formatAmount(totals.chargesTotal)],
    ["Grand total", formatAmount(totals.grandTotal)],
  ].forEach(([label, value], index, rows) => {
    const isLast = index === rows.length - 1;
    doc.setFont("helvetica", isLast ? "bold" : "normal");
    doc.setFontSize(isLast ? 11 : 9);
    doc.text(label, pageWidth - margin - 160, y);
    doc.text(value, pageWidth - margin, y, { align: "right" });
    y += 16;
  });

  if (po.termsAndConditions) {
    y += 14;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("TERMS & CONDITIONS", margin, y);
    doc.setFont("helvetica", "normal");
    doc.text(doc.splitTextToSize(po.termsAndConditions, pageWidth - margin * 2), margin, y + 14);
  }

  doc.save(`${po.poNumber || "purchase-order"}.pdf`);
};