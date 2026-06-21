package com.platform.auth.entity;

public enum ApprovalStatus {
    NOT_REQUIRED,   // for students & admins
    PENDING,        // trainer awaiting admin approval
    APPROVED,       // trainer approved
    REJECTED        // trainer rejected
}
