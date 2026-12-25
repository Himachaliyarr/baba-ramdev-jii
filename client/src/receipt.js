function formatCurrency(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) {
    throw new Error("The order total is invalid.");
  }
  return `₹${amount.toLocaleString("en-IN")}`;
}

function wrapText(context, value, maxWidth) {
  const lines = [];
  let line = "";

  for (const word of String(value).split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (context.measureText(candidate).width <= maxWidth) {
      line = candidate;
      continue;
    }

    if (line) lines.push(line);
    line = "";
    for (const character of word) {
      const next = line + character;
      if (context.measureText(next).width > maxWidth && line) {
        lines.push(line);
        line = character;
      } else {
        line = next;
      }
    }
  }

  if (line) lines.push(line);
  return lines;
}

function drawWrappedText(context, value, x, y, maxWidth, lineHeight) {
  const lines = wrapText(context, value, maxWidth);
  lines.forEach((line, index) => {
    context.fillText(line, x, y + index * lineHeight);
  });
  return y + lines.length * lineHeight;
}

function drawLabelValue(context, label, value, x, y, maxWidth) {
  context.font = '26px Arial, "Noto Sans Devanagari", sans-serif';
  context.fillStyle = "#51463e";
  context.fillText(label, x, y);
  context.font = '26px Arial, "Noto Sans Devanagari", sans-serif';
  context.fillStyle = "#211a16";
  const valueY = drawWrappedText(context, value, x + 250, y, maxWidth - 250, 36);
  return Math.max(y + 42, valueY + 8);
}

function drawOrderReceipt(order) {
  const canvas = document.createElement("canvas");
  const scale = 2;
  const pageWidth = 1240;
  const pageHeight = 1754;
  canvas.width = pageWidth * scale;
  canvas.height = pageHeight * scale;
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("This browser cannot create the order receipt.");
  }

  context.scale(scale, scale);
  const margin = 80;
  const contentWidth = pageWidth - margin * 2;
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, pageWidth, pageHeight);
  context.textBaseline = "alphabetic";

  context.strokeStyle = "#c39a4a";
  context.lineWidth = 2;
  context.strokeRect(28, 28, pageWidth - 56, pageHeight - 56);
  context.strokeStyle = "#ead9b5";
  context.lineWidth = 1;
  context.strokeRect(38, 38, pageWidth - 76, pageHeight - 76);

  context.textAlign = "center";
  context.fillStyle = "#8a6020";
  context.font = 'bold 34px "Noto Sans Devanagari", Arial, sans-serif';
  context.fillText("जय बाबा री सा", pageWidth / 2, 100);
  context.fillStyle = "#211a16";
  context.font = "bold 40px Arial, sans-serif";
  context.fillText("Order Confirmation / Receipt", pageWidth / 2, 158);
  context.fillStyle = "#8a6020";
  context.font = "bold 18px Arial, sans-serif";
  context.fillText("ORDER RECEIPT  •  NOT A TAX INVOICE", pageWidth / 2, 198);
  context.textAlign = "left";

  context.strokeStyle = "#a87b2c";
  context.lineWidth = 3;
  context.beginPath();
  context.moveTo(margin, 228);
  context.lineTo(pageWidth - margin, 228);
  context.stroke();

  context.fillStyle = "#f7f2e8";
  context.fillRect(margin, 248, contentWidth, 92);
  context.strokeStyle = "#ded6ca";
  context.lineWidth = 1;
  context.strokeRect(margin, 248, contentWidth, 92);
  context.fillStyle = "#211a16";
  context.font = "bold 21px Arial, sans-serif";
  context.fillText("ORDER ID", margin + 24, 282);
  context.fillText("ORDER DATE", 690, 282);
  context.font = "22px Arial, sans-serif";
  context.fillText(order.orderId, margin + 24, 318);
  context.fillText(new Date(order.createdAt).toLocaleString("en-IN"), 690, 318);

  context.font = "bold 30px Arial, sans-serif";
  context.fillStyle = "#211a16";
  context.fillText("Customer details", margin, 400);

  const customerTop = 426;
  let customerY = customerTop + 54;
  context.fillStyle = "#fffdf9";
  context.fillRect(margin, customerTop, contentWidth, 20);
  customerY = drawLabelValue(
    context,
    "Name:",
    order.name,
    margin + 28,
    customerY,
    contentWidth - 56,
  );
  customerY = drawLabelValue(
    context,
    "Phone:",
    order.phone,
    margin + 28,
    customerY,
    contentWidth - 56,
  );
  customerY = drawLabelValue(
    context,
    "Delivery address:",
    order.address,
    margin + 28,
    customerY,
    contentWidth - 56,
  );
  context.strokeStyle = "#ded6ca";
  context.lineWidth = 2;
  context.strokeRect(margin, customerTop, contentWidth, customerY - customerTop + 20);

  const orderDetailsY = customerY + 82;
  context.font = "bold 30px Arial, sans-serif";
  context.fillStyle = "#211a16";
  context.fillText("Order details", margin, orderDetailsY);

  const tableTop = orderDetailsY + 28;
  const rowHeight = 68;
  context.fillStyle = "#542a22";
  context.fillRect(margin, tableTop, contentWidth, rowHeight);
  context.strokeStyle = "#ded6ca";
  context.lineWidth = 2;
  context.strokeRect(margin, tableTop, contentWidth, rowHeight * 2);
  context.beginPath();
  context.moveTo(margin, tableTop + rowHeight);
  context.lineTo(pageWidth - margin, tableTop + rowHeight);
  context.stroke();

  const columns = [margin + 18, margin + 540, margin + 700, margin + 900];
  context.fillStyle = "#ffffff";
  context.font = "bold 21px Arial, sans-serif";
  ["Item", "Qty", "Unit price", "Amount"].forEach((label, index) => {
    context.fillText(label, columns[index], tableTop + 42);
  });
  context.fillStyle = "#211a16";
  context.font = "20px Arial, sans-serif";
  context.fillText("Baba Ramdev Ji Maharaj Murti", columns[0], tableTop + rowHeight + 42);
  context.fillText(String(order.quantity), columns[1], tableTop + rowHeight + 42);
  context.fillText(formatCurrency(order.unitPrice), columns[2], tableTop + rowHeight + 42);
  context.fillText(formatCurrency(order.total), columns[3], tableTop + rowHeight + 42);

  const totalTop = tableTop + rowHeight * 2 + 38;
  context.fillStyle = "#f7f2e8";
  context.fillRect(margin, totalTop, contentWidth, 82);
  context.strokeStyle = "#c39a4a";
  context.lineWidth = 2;
  context.strokeRect(margin, totalTop, contentWidth, 82);
  context.textAlign = "right";
  context.fillStyle = "#542a22";
  context.font = "bold 32px Arial, sans-serif";
  context.fillText(
    `TOTAL: ${formatCurrency(order.total)}`,
    pageWidth - margin,
    totalTop + 54,
  );
  context.textAlign = "center";
  context.fillStyle = "#655b54";
  context.font = "20px Arial, sans-serif";
  context.fillText(
    "Thank you for your order. Please keep this receipt for your records.",
    pageWidth / 2,
    pageHeight - 100,
  );
  context.textAlign = "left";

  return canvas;
}

export default async function generateOrderReceiptPdf(order) {
  if (
    !order ||
    typeof order.orderId !== "string" ||
    typeof order.name !== "string" ||
    typeof order.phone !== "string" ||
    typeof order.address !== "string" ||
    !Number.isInteger(Number(order.quantity))
  ) {
    throw new Error("Order details are incomplete; the receipt could not be created.");
  }

  const orderDate = new Date(order.createdAt);
  if (Number.isNaN(orderDate.getTime())) {
    throw new Error("The order date is invalid.");
  }

  const canvas = drawOrderReceipt(order);
  const { jsPDF } = await import("jspdf");
  const pdf = new jsPDF("p", "mm", "a4");
  pdf.addImage(canvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, 210, 297);
  return pdf.output("blob");
}
