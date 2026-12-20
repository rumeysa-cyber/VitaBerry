
package com.vitaberry.backend.service;

import com.vitaberry.backend.entity.Product;
import com.vitaberry.backend.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    // Get all products
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Get active products
    public List<Product> getActiveProducts() {
        return productRepository.findByActiveTrue();
    }

    // Get product by ID
    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Product not found"));
    }

    // Create product
    public Product createProduct(Product product) {
        validateMeasurement(product);

        return productRepository.save(product);
    }

    // Update product

    @Transactional
    public Product updateProduct(Long id, Product product) {

        validateMeasurement(product);

        Product existingProduct = getProductForUpdate(id);

        existingProduct.setName(product.getName());
        existingProduct.setWeight(product.getWeight());
        existingProduct.setUnit(product.getUnit());
        existingProduct.setPrice(product.getPrice());
        existingProduct.setStock(product.getStock());
        existingProduct.setDescription(product.getDescription());
        existingProduct.setImage(product.getImage());
        existingProduct.setCategory(product.getCategory());
        existingProduct.setActive(product.getActive());

        return productRepository.save(existingProduct);
    }

    // Delete product
    @Transactional
public void deleteProduct(Long id) {

    Product product = getProductForUpdate(id);

    product.setActive(false);

    productRepository.save(product);
}

    // Get products by category
    public List<Product> getProductsByCategory(String category) {
        return productRepository.findByCategory(category);
    }

    // Search products
    public List<Product> searchProducts(String name) {
        return productRepository.findByNameContainingIgnoreCase(name);
    }
    private Product getProductForUpdate(Long id) {

    return productRepository.findByIdForUpdate(id)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"));
}

public Product getActiveProductById(Long id) {
    return productRepository.findByIdAndActiveTrue(id)
            .orElseThrow(() ->
                new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Product not found"));
}

public List<Product> getActiveProductsByCategory(
        String category) {

    return productRepository
            .findByCategoryAndActiveTrue(category);
}

public List<Product> searchActiveProducts(String name) {
    return productRepository
            .findByNameContainingIgnoreCaseAndActiveTrue(name);
}

    private void validateMeasurement(Product product) {

        String unit = product.getUnit();

        if (unit == null ||
                !List.of("g", "ml", "set").contains(unit)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid product unit"
            );
        }

        if (product.getWeight() == null ||
                product.getWeight() <= 0) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Product quantity must be positive"
            );
        }
    }
}
