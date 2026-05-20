package com.dachuang.manager.common;

import java.util.Map;

public final class ProjectStatus {

    public static final String SUBMITTED = "SUBMITTED";
    public static final String UNDER_REVIEW = "UNDER_REVIEW";
    public static final String APPROVED = "APPROVED";
    public static final String CLOSED = "CLOSED";
    public static final String TERMINATED = "TERMINATED";

    private static final Map<String, Integer> RANK_MAP = Map.of(
            SUBMITTED, 1,
            UNDER_REVIEW, 2,
            APPROVED, 3,
            CLOSED, 4,
            TERMINATED, 5
    );

    private ProjectStatus() {
    }

    public static int rank(String statusCode) {
        return RANK_MAP.getOrDefault(statusCode, -1);
    }

    public static boolean isValid(String statusCode) {
        return RANK_MAP.containsKey(statusCode);
    }
}

