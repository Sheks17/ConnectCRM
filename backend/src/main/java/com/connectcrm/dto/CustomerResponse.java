package com.connectcrm.dto;

import com.connectcrm.entity.Customer;
import com.connectcrm.entity.CustomerStatus;
import java.time.Instant;

public record CustomerResponse(Long id, String firstName, String lastName, String email,
                               String phone, String company, CustomerStatus status, Instant createdAt) {
    public static CustomerResponse from(Customer customer) {
        return new CustomerResponse(customer.getId(), customer.getFirstName(), customer.getLastName(),
                customer.getEmail(), customer.getPhone(), customer.getCompany(),
                customer.getStatus(), customer.getCreatedAt());
    }
}
