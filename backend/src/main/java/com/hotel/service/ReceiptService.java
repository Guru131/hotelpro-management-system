package com.hotel.service;

import com.hotel.entity.Payment;
import com.itextpdf.kernel.colors.ColorConstants;
import com.itextpdf.kernel.pdf.PdfDocument;
import com.itextpdf.kernel.pdf.PdfWriter;
import com.itextpdf.layout.Document;
import com.itextpdf.layout.element.Cell;
import com.itextpdf.layout.element.Paragraph;
import com.itextpdf.layout.element.Table;
import com.itextpdf.layout.properties.TextAlignment;
import com.itextpdf.layout.properties.UnitValue;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.time.format.DateTimeFormatter;

@Service
public class ReceiptService {

    public byte[] generateReceipt(Payment payment) {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        PdfWriter writer = new PdfWriter(baos);
        PdfDocument pdf = new PdfDocument(writer);
        Document document = new Document(pdf);

        // Header
        Paragraph header = new Paragraph("PAYMENT RECEIPT")
                .setBold()
                .setFontSize(20)
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginBottom(20);
        document.add(header);

        // Sub-header details
        document.add(new Paragraph("Receipt No: " + payment.getPaymentNumber()).setBold());
        document.add(new Paragraph("Date: " + payment.getPaidDate().format(DateTimeFormatter.ofPattern("dd MMM yyyy HH:mm"))));
        document.add(new Paragraph("Property: " + payment.getProperty().getName()));
        document.add(new Paragraph("Tenant: " + payment.getTenant().getName() + " (" + payment.getTenant().getEmail() + ")").setMarginBottom(20));

        // Details Table
        Table table = new Table(UnitValue.createPercentArray(new float[]{40, 60})).useAllAvailableWidth();
        
        table.addHeaderCell(new Cell().add(new Paragraph("Description").setBold().setBackgroundColor(ColorConstants.LIGHT_GRAY)));
        table.addHeaderCell(new Cell().add(new Paragraph("Details").setBold().setBackgroundColor(ColorConstants.LIGHT_GRAY)));

        table.addCell(new Cell().add(new Paragraph("Payment Type")));
        table.addCell(new Cell().add(new Paragraph(String.valueOf(payment.getPaymentType()))));

        table.addCell(new Cell().add(new Paragraph("Billing Month")));
        table.addCell(new Cell().add(new Paragraph(payment.getBillingMonth() != null ? payment.getBillingMonth() : "N/A")));

        table.addCell(new Cell().add(new Paragraph("Payment Method")));
        table.addCell(new Cell().add(new Paragraph(payment.getPaymentMethod() != null ? payment.getPaymentMethod() : "N/A")));

        table.addCell(new Cell().add(new Paragraph("Transaction ID")));
        table.addCell(new Cell().add(new Paragraph(payment.getTransactionId() != null ? payment.getTransactionId() : "N/A")));

        table.addCell(new Cell().add(new Paragraph("Base Amount")));
        table.addCell(new Cell().add(new Paragraph("INR " + payment.getAmount().toString())));

        if (payment.getLateFee() != null && payment.getLateFee().signum() > 0) {
            table.addCell(new Cell().add(new Paragraph("Late Fee")));
            table.addCell(new Cell().add(new Paragraph("INR " + payment.getLateFee().toString())));
        }

        if (payment.getDiscount() != null && payment.getDiscount().signum() > 0) {
            table.addCell(new Cell().add(new Paragraph("Discount")));
            table.addCell(new Cell().add(new Paragraph("- INR " + payment.getDiscount().toString())));
        }

        document.add(table);

        // Total Amount
        java.math.BigDecimal total = payment.getAmount();
        if (payment.getLateFee() != null) total = total.add(payment.getLateFee());
        if (payment.getDiscount() != null) total = total.subtract(payment.getDiscount());

        Paragraph totalPara = new Paragraph("Total Paid: INR " + total.toString())
                .setBold()
                .setFontSize(14)
                .setTextAlignment(TextAlignment.RIGHT)
                .setMarginTop(20);
        document.add(totalPara);

        // Footer
        Paragraph footer = new Paragraph("This is a computer-generated receipt and does not require a signature.")
                .setFontSize(10)
                .setItalic()
                .setTextAlignment(TextAlignment.CENTER)
                .setMarginTop(50);
        document.add(footer);

        document.close();
        return baos.toByteArray();
    }
}
