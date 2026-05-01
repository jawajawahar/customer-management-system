package com.Jawahar.customer_management_backend.util;

import com.Jawahar.customer_management_backend.dto.*;
import com.Jawahar.customer_management_backend.entity.*;

import java.util.List;
import java.util.stream.Collectors;

public class CustomerMapper {

    public static CustomerResponseDTO toDTO(Customer customer) {

        List<String> mobiles = customer.getMobiles() == null ? null :
                customer.getMobiles().stream()
                        .map(Mobile::getNumber)
                        .collect(Collectors.toList());

        List<AddressResponseDTO> addresses = customer.getAddresses() == null ? null :
                customer.getAddresses().stream()
                        .map(a -> new AddressResponseDTO(
                                a.getId(),
                                a.getLine1(),
                                a.getLine2(),
                                a.getCity().getName(),
                                a.getCountry().getName()
                        ))
                        .collect(Collectors.toList());

        return new CustomerResponseDTO(
                customer.getId(),
                customer.getName(),
                customer.getNic(),
                customer.getDob(),
                mobiles,
                addresses
        );
    }

    public static List<CustomerResponseDTO> toDTOList(List<Customer> customers) {
        return customers.stream()
                .map(CustomerMapper::toDTO)
                .collect(Collectors.toList());
    }
}