
package com.vitaberry.backend.service;

import com.vitaberry.backend.dto.AddressRequest;
import com.vitaberry.backend.dto.AddressResponse;
import com.vitaberry.backend.entity.Address;
import com.vitaberry.backend.entity.User;
import com.vitaberry.backend.repository.AddressRepository;
import com.vitaberry.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional
public class AddressService {

    private final AddressRepository addressRepository;
    private final UserRepository userRepository;

    public AddressService(
            AddressRepository addressRepository,
            UserRepository userRepository) {

        this.addressRepository = addressRepository;
        this.userRepository = userRepository;
    }

    // Get current user
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));
    }

    // Lock user for address modifications
    private User getUserForUpdate(String email) {

        return userRepository.findByEmailForUpdate(email)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));
    }

    // Get all addresses
    @Transactional(readOnly = true)
    public List<AddressResponse> getAddresses(String email) {

        User user = getUser(email);

        return addressRepository
                .findByUserIdOrderByDefaultAddressDescCreatedAtDesc(
                        user.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get address by ID
    @Transactional(readOnly = true)
    public AddressResponse getAddress(
            String email, Long addressId) {

        User user = getUser(email);

        return toResponse(
                findUserAddress(addressId, user.getId()));
    }

    // Get default address
    @Transactional(readOnly = true)
    public AddressResponse getDefaultAddress(String email) {

        User user = getUser(email);

        Address address = addressRepository
                .findByUserIdAndDefaultAddressTrue(user.getId())
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Default address not found"));

        return toResponse(address);
    }

    // Create address
    public AddressResponse createAddress(
            String email, AddressRequest request) {

        validateRequest(request);

        User user = getUserForUpdate(email);

        boolean isFirstAddress =
                addressRepository.countByUserId(user.getId()) == 0;

        boolean makeDefault = isFirstAddress ||
                Boolean.TRUE.equals(request.defaultAddress());

        if (makeDefault) {
            clearDefaultAddresses(user.getId());
        }

        Address address = new Address();

        address.setUser(user);
        applyRequest(address, request);
        address.setDefaultAddress(makeDefault);

        return toResponse(
                addressRepository.save(address));
    }

    // Update address
    public AddressResponse updateAddress(
            String email,
            Long addressId,
            AddressRequest request) {

        validateRequest(request);

        User user = getUserForUpdate(email);

        Address address =
                findUserAddress(addressId, user.getId());

        boolean makeDefault =
                Boolean.TRUE.equals(address.getDefaultAddress()) ||
                Boolean.TRUE.equals(request.defaultAddress());

        if (makeDefault) {
            clearDefaultAddresses(user.getId());
        }

        applyRequest(address, request);
        address.setDefaultAddress(makeDefault);

        return toResponse(
                addressRepository.save(address));
    }

    // Set default address
    public AddressResponse setDefaultAddress(
            String email, Long addressId) {

        User user = getUserForUpdate(email);

        Address address =
                findUserAddress(addressId, user.getId());

        clearDefaultAddresses(user.getId());

        address.setDefaultAddress(true);

        return toResponse(
                addressRepository.save(address));
    }

    // Delete address
    public void deleteAddress(
            String email, Long addressId) {

        User user = getUserForUpdate(email);

        Address address =
                findUserAddress(addressId, user.getId());

        boolean wasDefault =
                Boolean.TRUE.equals(address.getDefaultAddress());

        addressRepository.delete(address);
        addressRepository.flush();

        if (wasDefault) {

            List<Address> remainingAddresses =
                    addressRepository
                        .findByUserIdOrderByDefaultAddressDescCreatedAtDesc(
                            user.getId());

            if (!remainingAddresses.isEmpty()) {

                Address newDefault =
                        remainingAddresses.get(0);

                newDefault.setDefaultAddress(true);

                addressRepository.save(newDefault);
            }
        }
    }

    // Find address belonging to current user
    private Address findUserAddress(
            Long addressId, Long userId) {

        return addressRepository
                .findByIdAndUserId(addressId, userId)
                .orElseThrow(() ->
                    new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Address not found"));
    }

    // Remove existing default address flags
    private void clearDefaultAddresses(Long userId) {

        List<Address> addresses =
                addressRepository.findByUserId(userId);

        for (Address address : addresses) {

            if (Boolean.TRUE.equals(
                    address.getDefaultAddress())) {

                address.setDefaultAddress(false);
                addressRepository.save(address);
            }
        }
    }

    // Apply request fields
    private void applyRequest(
            Address address, AddressRequest request) {

        address.setTitle(request.title().trim());
        address.setFullName(request.fullName().trim());
        address.setPhone(request.phone().trim());
        address.setCity(request.city().trim());
        address.setDistrict(request.district().trim());
        address.setNeighborhood(request.neighborhood().trim());
        address.setAddressLine(request.addressLine().trim());

        address.setPostalCode(
                request.postalCode() == null
                    ? null
                    : request.postalCode().trim());
    }

    // Validate address information
    private void validateRequest(AddressRequest request) {

        if (request == null ||
            invalid(request.title(), 255) ||
            invalid(request.fullName(), 255) ||
            invalid(request.phone(), 255) ||
            invalid(request.city(), 255) ||
            invalid(request.district(), 255) ||
            invalid(request.neighborhood(), 255) ||
            invalid(request.addressLine(), 1000) ||
            (request.postalCode() != null &&
             request.postalCode().length() > 255)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid address information");
        }
    }

    private boolean invalid(String value, int maxLength) {

        return value == null ||
                value.isBlank() ||
                value.length() > maxLength;
    }

    // Convert entity to DTO
    private AddressResponse toResponse(Address address) {

        return new AddressResponse(
                address.getId(),
                address.getTitle(),
                address.getFullName(),
                address.getPhone(),
                address.getCity(),
                address.getDistrict(),
                address.getNeighborhood(),
                address.getAddressLine(),
                address.getPostalCode(),
                address.getDefaultAddress(),
                address.getCreatedAt()
        );
    }
}
