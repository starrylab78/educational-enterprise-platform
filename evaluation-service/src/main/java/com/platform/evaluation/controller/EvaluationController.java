package com.platform.evaluation.controller;

import com.platform.evaluation.dto.EvaluationDto;
import com.platform.evaluation.service.EvaluationService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Evaluation Management")
public class EvaluationController {

    private final EvaluationService evaluationService;

    @GetMapping("/evaluations")
    public ResponseEntity<List<EvaluationDto.EvaluationResponse>> getAll() {
        return ResponseEntity.ok(evaluationService.getAllEvaluations());
    }

    @GetMapping("/evaluations/{id}")
    public ResponseEntity<EvaluationDto.EvaluationResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(evaluationService.getEvaluationById(id));
    }

    @PostMapping("/evaluations")
    public ResponseEntity<EvaluationDto.EvaluationResponse> create(
            @Valid @RequestBody EvaluationDto.CreateEvaluationRequest req) {
        return ResponseEntity.ok(evaluationService.createEvaluation(req));
    }

    @PutMapping("/evaluations/{id}")
    public ResponseEntity<EvaluationDto.EvaluationResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody EvaluationDto.CreateEvaluationRequest req) {
        return ResponseEntity.ok(evaluationService.updateEvaluation(id, req));
    }

    @DeleteMapping("/evaluations/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        evaluationService.deleteEvaluation(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/evaluations/{evalId}/rounds")
    public ResponseEntity<List<EvaluationDto.RoundResponse>> getRounds(@PathVariable Long evalId) {
        return ResponseEntity.ok(evaluationService.getRoundsByEvaluation(evalId));
    }

    @PostMapping("/rounds")
    public ResponseEntity<EvaluationDto.RoundResponse> createRound(
            @Valid @RequestBody EvaluationDto.CreateRoundRequest req) {
        return ResponseEntity.ok(evaluationService.createRound(req));
    }

    @PatchMapping("/rounds/{roundId}/assign-evaluator")
    public ResponseEntity<EvaluationDto.RoundResponse> assignEvaluator(
            @PathVariable Long roundId,
            @RequestParam Long evaluatorId,
            @RequestParam String evaluatorName) {
        return ResponseEntity.ok(evaluationService.assignEvaluator(roundId, evaluatorId, evaluatorName));
    }

    @GetMapping("/rounds/evaluator/{evaluatorId}")
    public ResponseEntity<List<EvaluationDto.RoundResponse>> getEvaluatorRounds(@PathVariable Long evaluatorId) {
        return ResponseEntity.ok(evaluationService.getEvaluatorRounds(evaluatorId));
    }

    @GetMapping("/rounds/{roundId}/scores")
    public ResponseEntity<List<EvaluationDto.ScoreResponse>> getScores(@PathVariable Long roundId) {
        return ResponseEntity.ok(evaluationService.getScoresByRound(roundId));
    }

    @PostMapping("/rounds/{roundId}/scores")
    public ResponseEntity<EvaluationDto.ScoreResponse> submitScore(
            @PathVariable Long roundId,
            @Valid @RequestBody EvaluationDto.SubmitScoreRequest req) {
        return ResponseEntity.ok(evaluationService.submitScore(roundId, req));
    }

    @GetMapping("/scores/participant/{participantId}")
    public ResponseEntity<List<EvaluationDto.ScoreResponse>> getParticipantScores(@PathVariable Long participantId) {
        return ResponseEntity.ok(evaluationService.getScoresByParticipant(participantId));
    }
}
