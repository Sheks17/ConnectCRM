package com.connectcrm.service;

import com.connectcrm.dto.CustomerRequest;
import com.connectcrm.dto.CustomerResponse;
import com.connectcrm.entity.Customer;
import com.connectcrm.exception.CustomerNotFoundException;
import com.connectcrm.repository.CustomerRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CustomerService {
    private final CustomerRepository repository;

    public CustomerService(CustomerRepository repository) {
        this.repository = repository;
    }

    public List<CustomerResponse> findAll() {
        return repository.findAll(Sort.by(Sort.Direction.DESC, "id")).stream()
                .map(CustomerResponse::from).toList();
    }

    public CustomerResponse findById(Long id) {
        return CustomerResponse.from(findCustomer(id));
    }

    @Transactional
    public CustomerResponse create(CustomerRequest request) {
        Customer customer = new Customer();
        applyChanges(customer, request);
        return CustomerResponse.from(repository.saveAndFlush(customer));
    }

    @Transactional
    public CustomerResponse update(Long id, CustomerRequest request) {
        Customer customer = findCustomer(id);
        applyChanges(customer, request);
        return CustomerResponse.from(repository.saveAndFlush(customer));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(findCustomer(id));
    }

    private Customer findCustomer(Long id) {
        return repository.findById(id).orElseThrow(() -> new CustomerNotFoundException(id));
    }

    private void applyChanges(Customer customer, CustomerRequest request) {
        customer.setFirstName(request.firstName());
        customer.setLastName(request.lastName());
        customer.setEmail(request.email());
        customer.setPhone(request.phone());
        customer.setCompany(request.company());
        customer.setStatus(request.status());
    }
}
