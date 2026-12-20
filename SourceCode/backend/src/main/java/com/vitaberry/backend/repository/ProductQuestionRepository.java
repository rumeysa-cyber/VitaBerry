package com.vitaberry.backend.repository;

import com.vitaberry.backend.entity.ProductQuestion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProductQuestionRepository
        extends JpaRepository<ProductQuestion, Long> {

    List<ProductQuestion>
    findByProductIdAndAnswerIsNotNullOrderByCreatedAtDesc(
            Long productId
    );

    List<ProductQuestion> findAllByOrderByCreatedAtDesc();

}