package com.hotel.controller;

import com.hotel.dto.request.PaymentRequest;
import com.hotel.dto.response.ApiResponse;
import com.hotel.dto.response.PaymentResponse;
import com.hotel.enums.PaymentStatus;
import com.hotel.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Tag(name = "Payment Management")
@SecurityRequirement(name = "bearerAuth")
public class PaymentController {

    private final PaymentService paymentService;
    private final com.hotel.repository.PaymentRepository paymentRepository; // Used directly to fetch entity for receipt
    private final com.hotel.service.ReceiptService receiptService;

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_PAYMENTS')")
    @Operation(summary = "Get all payments")
    public ResponseEntity<ApiResponse<Page<PaymentResponse>>> getAllPayments(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getAllPayments(pageable)));
    }

    @GetMapping("/tenant/{tenantId}")
    @PreAuthorize("hasAuthority('VIEW_PAYMENTS')")
    @Operation(summary = "Get payments by tenant")
    public ResponseEntity<ApiResponse<Page<PaymentResponse>>> getByTenant(
            @PathVariable Long tenantId, @PageableDefault Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getPaymentsByTenant(tenantId, pageable)));
    }

    @GetMapping("/property/{propertyId}")
    @PreAuthorize("hasAuthority('VIEW_PAYMENTS')")
    @Operation(summary = "Get payments by property")
    public ResponseEntity<ApiResponse<Page<PaymentResponse>>> getByProperty(
            @PathVariable Long propertyId, @PageableDefault Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getPaymentsByProperty(propertyId, pageable)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('VIEW_PAYMENTS')")
    @Operation(summary = "Get payment by ID")
    public ResponseEntity<ApiResponse<PaymentResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.getPaymentById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('VIEW_PAYMENTS')")
    @Operation(summary = "Create a payment record")
    public ResponseEntity<ApiResponse<PaymentResponse>> createPayment(@Valid @RequestBody PaymentRequest request) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.createPayment(request), "Payment record created"));
    }

    @PatchMapping("/{id}/mark-paid")
    @PreAuthorize("hasAuthority('MANAGE_PAYMENTS')")
    @Operation(summary = "Mark payment as paid")
    public ResponseEntity<ApiResponse<PaymentResponse>> markAsPaid(
            @PathVariable Long id,
            @RequestParam(required = false) String transactionId,
            @RequestParam(required = false) String paymentMethod) {
        return ResponseEntity.ok(ApiResponse.success(
                paymentService.markAsPaid(id, transactionId, paymentMethod), "Payment marked as paid"));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAuthority('MANAGE_PAYMENTS')")
    @Operation(summary = "Update payment status")
    public ResponseEntity<ApiResponse<PaymentResponse>> updateStatus(
            @PathVariable Long id, @RequestParam PaymentStatus status) {
        return ResponseEntity.ok(ApiResponse.success(paymentService.updatePaymentStatus(id, status)));
    }

    @GetMapping("/{id}/receipt")
    @PreAuthorize("hasAuthority('VIEW_PAYMENTS')")
    @Operation(summary = "Download Payment Receipt PDF")
    public org.springframework.http.ResponseEntity<byte[]> downloadReceipt(@PathVariable Long id) {
        com.hotel.entity.Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new com.hotel.exception.ResourceNotFoundException("Payment", "id", id));
        
        if (payment.getPaymentStatus() != PaymentStatus.PAID) {
            throw new com.hotel.exception.BadRequestException("Receipt can only be generated for PAID payments");
        }

        byte[] pdfBytes = receiptService.generateReceipt(payment);

        org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
        headers.setContentType(org.springframework.http.MediaType.APPLICATION_PDF);
        headers.setContentDispositionFormData("filename", "Receipt-" + payment.getPaymentNumber() + ".pdf");

        return org.springframework.http.ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }
}
