package com.app.issuehub.auth;

import com.app.issuehub.auth.dto.AuthResponse;
import com.app.issuehub.auth.dto.LoginRequest;
import com.app.issuehub.auth.dto.RegisterRequest;
import com.app.issuehub.User.User;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {

        User user = authService.register(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(user);
    }


    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {

        String token = authService.Login(request);
        return ResponseEntity.ok(new AuthResponse(token));
    }
}

