
package com.vitaberry.backend.repository;

import com.vitaberry.backend.entity.CartMerge;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CartMergeRepository
        extends JpaRepository<CartMerge, Long> {

    boolean existsByUserIdAndMergeId(
            Long userId,
            String mergeId
    );
}
