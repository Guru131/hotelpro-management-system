package com.hotel.service;

import com.hotel.dto.request.ExpenseRequest;
import com.hotel.entity.Expense;
import com.hotel.entity.Property;
import com.hotel.entity.User;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.ExpenseRepository;
import com.hotel.repository.PropertyRepository;
import com.hotel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;

    public Page<Expense> getAllExpenses(Pageable pageable) {
        return expenseRepository.findAll(pageable);
    }

    public Page<Expense> getExpensesByProperty(Long propertyId, Pageable pageable) {
        return expenseRepository.findByPropertyId(propertyId, pageable);
    }

    public Expense getExpenseById(Long id) {
        return expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", "id", id));
    }

    @Transactional
    public Expense createExpense(ExpenseRequest request) {
        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property", "id", request.getPropertyId()));

        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User recorder = userRepository.findByEmail(currentUserEmail).orElse(null);

        Expense expense = Expense.builder()
                .property(property)
                .category(request.getCategory())
                .description(request.getDescription())
                .amount(request.getAmount())
                .expenseDate(request.getExpenseDate())
                .vendorName(request.getVendorName())
                .invoiceNumber(request.getInvoiceNumber())
                .attachmentUrl(request.getAttachmentUrl())
                .recordedBy(recorder)
                .build();

        return expenseRepository.save(expense);
    }

    @Transactional
    public void deleteExpense(Long id) {
        Expense expense = getExpenseById(id);
        expenseRepository.delete(expense);
    }
}
