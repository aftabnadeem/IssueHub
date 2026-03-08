package com.app.issuehub.auth;

import com.app.issuehub.auth.dto.LoginRequest;
import com.app.issuehub.auth.dto.RegisterRequest;
import com.app.issuehub.common.exception.BadRequestException;
import com.app.issuehub.common.exception.UnauthorizedException;
import com.app.issuehub.security.JwtUtil;
import com.app.issuehub.User.User;
import com.app.issuehub.User.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public User register(RegisterRequest request) {

        // 1. Check email uniqueness
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already registered");
        }

        // 2. Create user
        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        return userRepository.save(user);
    }

    public String Login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail()).orElseThrow(
                () -> new UnauthorizedException("Invalid Credentials")
        );

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new UnauthorizedException("Invalid Credentials");
        } else {
            return jwtUtil.generateToken(user.getId());
        }
    }

}

