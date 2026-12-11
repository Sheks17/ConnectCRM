package com.connectcrm.dto;

import com.connectcrm.entity.CustomerStatus;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Locale;

public record CustomerRequest(
        @NotBlank(message = "First name is required.")
        @Size(max = 100, message = "First name must be 100 characters or fewer.") String firstName,
        @NotBlank(message = "Last name is required.")
        @Size(max = 100, message = "Last name must be 100 characters or fewer.") String lastName,
        @NotBlank(message = "Email is required.")
        @Email(message = "Enter a valid email address.")
        @Size(max = 254, message = "Email must be 254 characters or fewer.") String email,
        @Size(max = 40, message = "Phone must be 40 characters or fewer.") String phone,
        @Size(max = 200, message = "Company must be 200 characters or fewer.") String company,
        @NotNull(message = "Status is required.") CustomerStatus status
) {
    public CustomerRequest {
        firstName = firstName == null ? "" : firstName.strip();
        lastName = lastName == null ? "" : lastName.strip();
        email = email == null ? "" : email.strip().toLowerCase(Locale.ROOT);
        phone = phone == null ? "" : phone.strip();
        company = company == null ? "" : company.strip();
    }
}
