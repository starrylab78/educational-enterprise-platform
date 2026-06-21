package com.platform.evaluation.dto;

import com.platform.evaluation.entity.ScoreStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class EvaluationDto {

    @Data
    public static class CreateEvaluationRequest {
        @NotBlank private String title;
        private Long batchId;
        private String batchName;
        private Long technologyId;
        private String technologyName;
        @NotNull private Integer totalRounds;
    }

    @Data
    public static class CreateRoundRequest {
        @NotNull private Long evaluationId;
        @NotNull private Integer roundNumber;
        @NotBlank private String roundName;
        private Long evaluatorId;
        private String evaluatorName;
    }

    @Data
    public static class SubmitScoreRequest {
        @NotNull private Long participantId;
        @NotBlank private String participantName;
        private String participantEmail;
        @NotNull private Double score;
        private Double maxScore = 100.0;
        private String comments;
    }

    @Data
    public static class ScoreResponse {
        private Long id;
        private Long roundId;
        private Long participantId;
        private String participantName;
        private String participantEmail;
        private Double score;
        private Double maxScore;
        private String comments;
        private ScoreStatus status;
        private LocalDateTime createdAt;
    }

    @Data
    public static class RoundResponse {
        private Long id;
        private Long evaluationId;
        private Integer roundNumber;
        private String roundName;
        private Long evaluatorId;
        private String evaluatorName;
        private boolean active;
        private List<ScoreResponse> scores;
        private Double averageScore;
        private LocalDateTime createdAt;
    }

    @Data
    public static class EvaluationResponse {
        private Long id;
        private String title;
        private Long batchId;
        private String batchName;
        private Long technologyId;
        private String technologyName;
        private Integer totalRounds;
        private boolean active;
        private List<RoundResponse> rounds;
        private LocalDateTime createdAt;
    }
}
