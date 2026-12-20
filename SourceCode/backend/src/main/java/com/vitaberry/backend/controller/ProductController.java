
package com.vitaberry.backend.controller;

import com.vitaberry.backend.entity.Product;
import com.vitaberry.backend.service.ProductService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }
@GetMapping("/admin")
public List<Product> getAllProductsForAdmin() {
    return productService.getAllProducts();
}

@GetMapping("/admin/{id}")
public Product getProductForAdmin(
        @PathVariable Long id) {

    return productService.getProductById(id);
}
   

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product createProduct(@RequestBody Product product) {
        return productService.createProduct(product);
    }

    @PutMapping("/{id}")
    public Product updateProduct(
            @PathVariable Long id,
            @RequestBody Product product) {
        return productService.updateProduct(id, product);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
    }
@GetMapping
public List<Product> getAllProducts() {
    return productService.getActiveProducts();
}

@GetMapping("/active")
public List<Product> getActiveProducts() {
    return productService.getActiveProducts();
}

@GetMapping("/{id}")
public Product getProductById(@PathVariable Long id) {
    return productService.getActiveProductById(id);
}

@GetMapping("/category/{category}")
public List<Product> getProductsByCategory(
        @PathVariable String category) {

    return productService.getActiveProductsByCategory(category);
}

@GetMapping("/search")
public List<Product> searchProducts(
        @RequestParam String name) {

    return productService.searchActiveProducts(name);
}
}
