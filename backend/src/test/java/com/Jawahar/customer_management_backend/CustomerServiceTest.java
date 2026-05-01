package com.Jawahar.customer_management_backend;

import com.Jawahar.customer_management_backend.dto.*;
import com.Jawahar.customer_management_backend.entity.*;
import com.Jawahar.customer_management_backend.repository.*;
import com.Jawahar.customer_management_backend.service.CustomerService;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.*;

import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
public class CustomerServiceTest {

    @Mock private CustomerRepository customerRepo;
    @Mock private CityRepository cityRepo;
    @Mock private CountryRepository countryRepo;

    @InjectMocks private CustomerService service;

    // =========================
    // CREATE SUCCESS
    // =========================
    @Test
    void testCreateCustomer_Success() {

        CustomerRequestDTO dto = new CustomerRequestDTO();
        dto.setName("Kasun");
        dto.setNic("12345V");
        dto.setDob(LocalDate.now());

        when(customerRepo.findByNic("12345V")).thenReturn(Optional.empty());
        when(customerRepo.save(any(Customer.class))).thenAnswer(i -> {
            Customer c = i.getArgument(0);
            c.setId(1L);
            return c;
        });

        CustomerResponseDTO result = service.create(dto);

        assertNotNull(result);
        assertEquals("Kasun", result.getName());
        verify(customerRepo).save(any());
    }

    // =========================
    // CREATE (DUPLICATE NIC → UPDATE) 🔥 FIXED
    // =========================
    @Test
    void testCreateCustomer_DuplicateNic_ShouldThrowException() {

        CustomerRequestDTO dto = new CustomerRequestDTO();
        dto.setName("Kasun");
        dto.setNic("123");
        dto.setDob(LocalDate.now());

        when(customerRepo.findByNic("123"))
                .thenReturn(Optional.of(new Customer()));

        RuntimeException ex = assertThrows(RuntimeException.class, () -> {
            service.create(dto);
        });

        assertTrue(ex.getMessage().contains("already exists"));

        verify(customerRepo, never()).save(any());
    }
    // =========================
    // PAGINATION
    // =========================
    @Test
    void testGetAll_Paginated() {

        Pageable pageable = PageRequest.of(0, 10);

        Customer customer = new Customer();
        customer.setName("Jawahar");

        Page<Customer> page = new PageImpl<>(List.of(customer));

        when(customerRepo.findAll(pageable)).thenReturn(page);

        Page<CustomerResponseDTO> result = service.getAll(pageable);

        assertEquals(1, result.getContent().size());
        assertEquals("Jawahar", result.getContent().get(0).getName());
    }

    // =========================
    // DELETE
    // =========================
    @Test
    void testDelete() {
        service.delete(1L);
        verify(customerRepo, times(1)).deleteById(1L);
    }
}