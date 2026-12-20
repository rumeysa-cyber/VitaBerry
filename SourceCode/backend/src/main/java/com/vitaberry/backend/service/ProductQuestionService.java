package com.vitaberry.backend.service;

import com.vitaberry.backend.dto.AskQuestionRequest;
import com.vitaberry.backend.dto.AnswerQuestionRequest;
import com.vitaberry.backend.dto.ProductQuestionResponse;
import com.vitaberry.backend.entity.Product;
import com.vitaberry.backend.entity.ProductQuestion;
import com.vitaberry.backend.entity.User;
import com.vitaberry.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class ProductQuestionService {

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public ProductQuestionService(
            ProductQuestionRepository questionRepository,
            ProductRepository productRepository,
            UserRepository userRepository) {

        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // Customer - Ask a question
    public ProductQuestionResponse askQuestion(
            String email,
            Long productId,
            AskQuestionRequest request) {

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "User not found"));

        Product product =
                productRepository.findByIdAndActiveTrue(productId)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Product not found"));

        ProductQuestion question = new ProductQuestion();

        question.setUser(user);
        question.setProduct(product);
        question.setQuestion(request.question().trim());

        return toResponse(
                questionRepository.save(question)
        );
    }

    // Public - Get answered questions for a product
    @Transactional(readOnly = true)
    public List<ProductQuestionResponse> getProductQuestions(
            Long productId) {

        productRepository.findByIdAndActiveTrue(productId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Product not found"));

        return questionRepository
                .findByProductIdAndAnswerIsNotNullOrderByCreatedAtDesc(
                        productId
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Admin - Get all questions
    @Transactional(readOnly = true)
    public List<ProductQuestionResponse> getAllQuestions() {

        return questionRepository
                .findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Admin - Answer or update a question's answer
    public ProductQuestionResponse answerQuestion(
            Long id,
            AnswerQuestionRequest request) {

        ProductQuestion question =
                questionRepository.findById(id)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Question not found"));

        question.setAnswer(request.answer().trim());
        question.setAnsweredAt(LocalDateTime.now());

        return toResponse(
                questionRepository.save(question)
        );
    }
    // Admin - Delete question
    public void deleteQuestion(Long id) {

        ProductQuestion question =
                questionRepository.findById(id)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Question not found"));

        questionRepository.delete(question);
    }

    // Admin - Delete answer only
    public ProductQuestionResponse deleteAnswer(Long id) {

        ProductQuestion question =
                questionRepository.findById(id)
                        .orElseThrow(() ->
                                new ResponseStatusException(
                                        HttpStatus.NOT_FOUND,
                                        "Question not found"));

        question.setAnswer(null);
        question.setAnsweredAt(null);

        return toResponse(
                questionRepository.save(question)
        );
    }

    private ProductQuestionResponse toResponse(
            ProductQuestion question) {

        return new ProductQuestionResponse(
                question.getId(),
                question.getProduct().getId(),
                question.getProduct().getName(),
                question.getQuestion(),
                question.getAnswer(),
                question.getCreatedAt(),
                question.getAnsweredAt()
        );
    }
}