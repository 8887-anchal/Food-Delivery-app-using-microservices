package com.foodDelivery.foodDelivery_Auth.service;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.util.Date;
@Service
public class JwtService {
    private static final String SECRET = "404E635266556A586E3272357538782F413F4428472B4B6250645367566B5970";
    private static final long EXPIRY_MS = 86_400_000L;
    private SecretKey key() {
        int len = SECRET.length();
        byte[] data = new byte[len / 2];
        for (int i = 0; i < len; i += 2)
            data[i / 2] = (byte) ((Character.digit(SECRET.charAt(i), 16) << 4) + Character.digit(SECRET.charAt(i + 1), 16));
        return Keys.hmacShaKeyFor(data);
    }
    public String generateToken(String email, String role) {
        return Jwts.builder().subject(email).claim("role", role)
                .issuedAt(new Date()).expiration(new Date(System.currentTimeMillis() + EXPIRY_MS))
                .signWith(key()).compact();
    }
}
