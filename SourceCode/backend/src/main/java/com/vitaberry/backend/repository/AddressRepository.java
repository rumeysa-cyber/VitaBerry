
package com.vitaberry.backend.repository;

import com.vitaberry.backend.entity.Address;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AddressRepository
        extends JpaRepository<Address, Long> {

    List<Address> findByUserIdOrderByDefaultAddressDescCreatedAtDesc(
            Long userId);

    Optional<Address> findByIdAndUserId(
            Long id, Long userId);

    Optional<Address> findByUserIdAndDefaultAddressTrue(
            Long userId);

    List<Address> findByUserId(Long userId);

    long countByUserId(Long userId);
}
