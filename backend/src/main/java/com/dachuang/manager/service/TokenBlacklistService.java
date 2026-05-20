package com.dachuang.manager.service;

import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TokenBlacklistService {

    private final Map<String, Long> tokenBlacklist = new ConcurrentHashMap<>();

    public void blacklist(String token, long expirationAtMillis) {
        tokenBlacklist.put(token, expirationAtMillis);
    }

    public boolean isBlacklisted(String token) {
        Long expirationAt = tokenBlacklist.get(token);
        if (expirationAt == null) {
            return false;
        }
        if (expirationAt <= System.currentTimeMillis()) {
            tokenBlacklist.remove(token);
            return false;
        }
        return true;
    }
}

