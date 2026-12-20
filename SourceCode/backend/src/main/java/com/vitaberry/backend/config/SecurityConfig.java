
package com.vitaberry.backend.config;

import com.vitaberry.backend.security.JwtAuthenticationFilter;
import com.vitaberry.backend.security.CustomUserDetailsService;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.config.Customizer;

import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
public CorsConfigurationSource corsConfigurationSource() {

    CorsConfiguration configuration =
            new CorsConfiguration();

    configuration.setAllowedOrigins(List.of(
            "http://localhost:5173"
    ));

    configuration.setAllowedMethods(List.of(
            "GET",
            "POST",
            "PUT",
            "PATCH",
            "DELETE",
            "OPTIONS"
    ));

    configuration.setAllowedHeaders(List.of(
            "Authorization",
            "Content-Type",
            "Accept"
    ));

    configuration.setAllowCredentials(false);

    configuration.setMaxAge(3600L);

    UrlBasedCorsConfigurationSource source =
            new UrlBasedCorsConfigurationSource();

    source.registerCorsConfiguration(
            "/api/**", configuration);

    return source;
}

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CustomUserDetailsService userDetailsService;

    public SecurityConfig(
            JwtAuthenticationFilter jwtAuthenticationFilter,
            CustomUserDetailsService userDetailsService) {

        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.userDetailsService = userDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {

        DaoAuthenticationProvider provider =
                new DaoAuthenticationProvider(userDetailsService);

        provider.setPasswordEncoder(passwordEncoder());

        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration configuration)
            throws Exception {

        return configuration.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(
            HttpSecurity http) throws Exception {

        http
    .cors(Customizer.withDefaults())
    .csrf(csrf -> csrf.disable())

            .sessionManagement(session -> session
                .sessionCreationPolicy(
                    SessionCreationPolicy.STATELESS))

            .authorizeHttpRequests(auth -> auth

                .dispatcherTypeMatchers(
                    jakarta.servlet.DispatcherType.ERROR
                ).permitAll()

                // Authentication
                .requestMatchers(HttpMethod.POST,
                    "/api/auth/register",
                    "/api/auth/login").permitAll()

                // Admin product access
                .requestMatchers(
                    "/api/products/admin",
                    "/api/products/admin/**"
                ).hasRole("ADMIN")

                // Public product access
                .requestMatchers(HttpMethod.GET,
                    "/api/products",
                    "/api/products/**").permitAll()

                // Admin product management
                .requestMatchers(HttpMethod.POST,
                    "/api/products",
                    "/api/products/**").hasRole("ADMIN")

                .requestMatchers(HttpMethod.PUT,
                    "/api/products/**").hasRole("ADMIN")

                .requestMatchers(HttpMethod.DELETE,
                    "/api/products/**").hasRole("ADMIN")

                // Admin order management
                .requestMatchers(
                    "/api/orders/admin",
                    "/api/orders/admin/**"
                ).hasRole("ADMIN")

            
                // Customer orders, cart and addresses
.requestMatchers(
    "/api/orders",
    "/api/orders/**",
    "/api/cart",
    "/api/cart/**",
    "/api/addresses",
    "/api/addresses/**"
).hasRole("CUSTOMER")
                            // Admin question management
                            .requestMatchers(
                                    "/api/questions/admin",
                                    "/api/questions/admin/**"
                            ).hasRole("ADMIN")

// Public answered questions
                            .requestMatchers(
                                    HttpMethod.GET,
                                    "/api/questions/products/*"
                            ).permitAll()

// Customer - Ask a question
                            .requestMatchers(
                                    HttpMethod.POST,
                                    "/api/questions/products/*"
                            ).hasRole("CUSTOMER")

// Deny undefined question endpoints
                            .requestMatchers(
                                    "/api/questions",
                                    "/api/questions/**"
                            ).denyAll()
// Customer profile management
                            .requestMatchers(
                                    "/api/users/me",
                                    "/api/users/me/**"
                            ).hasRole("CUSTOMER")

                            .requestMatchers(
                                    "/api/users",
                                    "/api/users/**"
                            ).denyAll()
                .anyRequest().authenticated()
            )

            .authenticationProvider(authenticationProvider())

            .addFilterBefore(
                jwtAuthenticationFilter,
                UsernamePasswordAuthenticationFilter.class
            )

            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable());

        return http.build();
    }
}
