package com.vitaberry.backend;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest(properties = {
        "app.jwt.secret=Vml0YUJlcnJ5LXRlc3Qtb25seS1rZXktZm9yLWNvbnRleHQtbG9hZHMtbm90LWZvci1wcm9kdWN0aW9uLTIwMjYtZXhhbXBsZQ=="
})
class BackendApplicationTests {

    @Test
    void contextLoads() {
    }
}