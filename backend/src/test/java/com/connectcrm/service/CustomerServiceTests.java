package com.connectcrm.service;

import com.connectcrm.dto.CustomerRequest;
import com.connectcrm.entity.Customer;
import com.connectcrm.entity.CustomerStatus;
import com.connectcrm.exception.CustomerNotFoundException;
import com.connectcrm.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class CustomerServiceTests {
    private CustomerRepository repository;
    private CustomerService service;

    @BeforeEach
    void setUp() {
        repository = mock(CustomerRepository.class);
        service = new CustomerService(repository);
    }

    private CustomerRequest request() {
        return new CustomerRequest(" Ada ", " Lovelace ", " ADA@example.com ", null, " Engines ", CustomerStatus.ACTIVE);
    }

    @Test
    void createsCustomerWithNormalizedFields() {
        when(repository.saveAndFlush(any(Customer.class))).thenAnswer(invocation -> invocation.getArgument(0));
        var customer = service.create(request());
        assertEquals("Ada", customer.firstName());
        assertEquals("Lovelace", customer.lastName());
        assertEquals("ada@example.com", customer.email());
        assertEquals("", customer.phone());
        assertEquals("Engines", customer.company());
        assertEquals(CustomerStatus.ACTIVE, customer.status());
    }

    @Test
    void updatesTheExistingCustomer() {
        Customer existing = new Customer();
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        when(repository.saveAndFlush(existing)).thenReturn(existing);
        service.update(1L, request());
        assertEquals("Ada", existing.getFirstName());
        assertEquals(CustomerStatus.ACTIVE, existing.getStatus());
        verify(repository).saveAndFlush(existing);
    }

    @Test
    void missingCustomerCannotBeUpdatedOrDeleted() {
        when(repository.findById(1L)).thenReturn(Optional.empty());
        assertThrows(CustomerNotFoundException.class, () -> service.update(1L, request()));
        assertThrows(CustomerNotFoundException.class, () -> service.delete(1L));
        verify(repository, never()).saveAndFlush(any());
        verify(repository, never()).delete(any());
    }

    @Test
    void deletesTheRequestedCustomer() {
        Customer existing = new Customer();
        when(repository.findById(1L)).thenReturn(Optional.of(existing));
        service.delete(1L);
        verify(repository).delete(existing);
    }
}
