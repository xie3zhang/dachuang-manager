package com.dachuang.manager.dto;

public class LoginResponse {

    private String token;
    private String tokenType;
    private CurrentUserResponse user;

    public LoginResponse() {
    }

    public LoginResponse(String token, String tokenType, CurrentUserResponse user) {
        this.token = token;
        this.tokenType = tokenType;
        this.user = user;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public CurrentUserResponse getUser() {
        return user;
    }

    public void setUser(CurrentUserResponse user) {
        this.user = user;
    }
}

