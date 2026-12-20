
package com.vitaberry.backend.controller;

import com.vitaberry.backend.dto.AddressRequest;
import com.vitaberry.backend.dto.AddressResponse;
import com.vitaberry.backend.service.AddressService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/addresses")
public class AddressController {

    private final AddressService addressService;

    public AddressController(AddressService addressService) {
        this.addressService = addressService;
    }

    // Get all addresses
    @GetMapping
    public List<AddressResponse> getAddresses(
            Principal principal) {

        return addressService.getAddresses(
                principal.getName());
    }

    // Get address by ID
    @GetMapping("/{id}")
    public AddressResponse getAddress(
            Principal principal,
            @PathVariable Long id) {

        return addressService.getAddress(
                principal.getName(), id);
    }

    // Get default address
    @GetMapping("/default")
    public AddressResponse getDefaultAddress(
            Principal principal) {

        return addressService.getDefaultAddress(
                principal.getName());
    }

    // Create address
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AddressResponse createAddress(
            Principal principal,
            @RequestBody AddressRequest request) {

        return addressService.createAddress(
                principal.getName(), request);
    }

    // Update address
    @PutMapping("/{id}")
    public AddressResponse updateAddress(
            Principal principal,
            @PathVariable Long id,
            @RequestBody AddressRequest request) {

        return addressService.updateAddress(
                principal.getName(), id, request);
    }

    // Set default address
    @PutMapping("/{id}/default")
    public AddressResponse setDefaultAddress(
            Principal principal,
            @PathVariable Long id) {

        return addressService.setDefaultAddress(
                principal.getName(), id);
    }

    // Delete address
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAddress(
            Principal principal,
            @PathVariable Long id) {

        addressService.deleteAddress(
                principal.getName(), id);
    }
}
