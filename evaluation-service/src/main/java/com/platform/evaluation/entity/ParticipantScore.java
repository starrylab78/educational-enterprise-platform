package com.platform.evaluation.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "participant_scores")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ParticipantScore {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "round_id")
    private EvaluationRound round;

    private Long participantId;
    private String participantName;
    private String participantEmail;
    private Double score;
    private Double maxScore;

    @Column(length = 2000)
    private String comments;

    @Enumerated(EnumType.STRING)
    private ScoreStatus status;

    @Column(updatable = false)
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @PrePersist protected void onCreate() { createdAt = updatedAt = LocalDateTime.now(); }
    @PreUpdate protected void onUpdate() { updatedAt = LocalDateTime.now(); }
}
