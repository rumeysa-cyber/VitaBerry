package com.vitaberry.backend.controller;

import com.vitaberry.backend.dto.AskQuestionRequest;
import com.vitaberry.backend.dto.AnswerQuestionRequest;
import com.vitaberry.backend.dto.ProductQuestionResponse;
import com.vitaberry.backend.service.ProductQuestionService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/questions")
public class ProductQuestionController {

    private final ProductQuestionService questionService;

    public ProductQuestionController(
            ProductQuestionService questionService) {

        this.questionService = questionService;
    }

    // Customer - Ask a question
    @PostMapping("/products/{productId}")
    @ResponseStatus(HttpStatus.CREATED)
    public ProductQuestionResponse askQuestion(
            Principal principal,
            @PathVariable Long productId,
            @Valid @RequestBody AskQuestionRequest request) {

        return questionService.askQuestion(
                principal.getName(),
                productId,
                request
        );
    }

    // Public - Get answered questions
    @GetMapping("/products/{productId}")
    public List<ProductQuestionResponse> getProductQuestions(
            @PathVariable Long productId) {

        return questionService.getProductQuestions(productId);
    }

    // Admin - Get all questions
    @GetMapping("/admin")
    public List<ProductQuestionResponse> getAllQuestions() {

        return questionService.getAllQuestions();
    }

    // Admin - Answer a question
    @PutMapping("/admin/{id}/answer")
    public ProductQuestionResponse answerQuestion(
            @PathVariable Long id,
            @Valid @RequestBody AnswerQuestionRequest request) {

        return questionService.answerQuestion(id, request);
    }
    // Admin - Delete question
    @DeleteMapping("/admin/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteQuestion(@PathVariable Long id) {

        questionService.deleteQuestion(id);
    }

    // Admin - Delete answer
    @DeleteMapping("/admin/{id}/answer")
    public ProductQuestionResponse deleteAnswer(
            @PathVariable Long id) {

        return questionService.deleteAnswer(id);
    }
}