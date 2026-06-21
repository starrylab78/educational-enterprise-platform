package com.platform.evaluation.service;

import com.platform.evaluation.dto.EvaluationDto;
import com.platform.evaluation.entity.*;
import com.platform.evaluation.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class EvaluationService {

    private final EvaluationRepository evaluationRepository;
    private final EvaluationRoundRepository roundRepository;
    private final ParticipantScoreRepository scoreRepository;

    public List<EvaluationDto.EvaluationResponse> getAllEvaluations() {
        return evaluationRepository.findByActiveTrue().stream().map(this::mapEval).toList();
    }

    public EvaluationDto.EvaluationResponse getEvaluationById(Long id) {
        return mapEval(evaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evaluation not found: " + id)));
    }

    @Transactional
    public EvaluationDto.EvaluationResponse createEvaluation(EvaluationDto.CreateEvaluationRequest req) {
        Evaluation eval = Evaluation.builder()
                .title(req.getTitle())
                .batchId(req.getBatchId()).batchName(req.getBatchName())
                .technologyId(req.getTechnologyId()).technologyName(req.getTechnologyName())
                .totalRounds(req.getTotalRounds()).active(true)
                .build();
        return mapEval(evaluationRepository.save(eval));
    }

    @Transactional
    public EvaluationDto.EvaluationResponse updateEvaluation(Long id, EvaluationDto.CreateEvaluationRequest req) {
        Evaluation eval = evaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evaluation not found"));
        eval.setTitle(req.getTitle());
        eval.setBatchId(req.getBatchId()); eval.setBatchName(req.getBatchName());
        eval.setTechnologyId(req.getTechnologyId()); eval.setTechnologyName(req.getTechnologyName());
        eval.setTotalRounds(req.getTotalRounds());
        return mapEval(evaluationRepository.save(eval));
    }

    @Transactional
    public void deleteEvaluation(Long id) {
        Evaluation eval = evaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evaluation not found"));
        eval.setActive(false);
        evaluationRepository.save(eval);
    }

    public List<EvaluationDto.RoundResponse> getRoundsByEvaluation(Long evalId) {
        return roundRepository.findByEvaluationIdOrderByRoundNumberAsc(evalId)
                .stream().map(this::mapRound).toList();
    }

    public List<EvaluationDto.RoundResponse> getEvaluatorRounds(Long evaluatorId) {
        return roundRepository.findByEvaluatorIdAndActiveTrue(evaluatorId)
                .stream().map(this::mapRound).toList();
    }

    @Transactional
    public EvaluationDto.RoundResponse createRound(EvaluationDto.CreateRoundRequest req) {
        Evaluation eval = evaluationRepository.findById(req.getEvaluationId())
                .orElseThrow(() -> new RuntimeException("Evaluation not found"));
        EvaluationRound round = EvaluationRound.builder()
                .evaluation(eval)
                .roundNumber(req.getRoundNumber()).roundName(req.getRoundName())
                .evaluatorId(req.getEvaluatorId()).evaluatorName(req.getEvaluatorName())
                .active(true).build();
        return mapRound(roundRepository.save(round));
    }

    @Transactional
    public EvaluationDto.RoundResponse assignEvaluator(Long roundId, Long evaluatorId, String evaluatorName) {
        EvaluationRound round = roundRepository.findById(roundId)
                .orElseThrow(() -> new RuntimeException("Round not found"));
        round.setEvaluatorId(evaluatorId);
        round.setEvaluatorName(evaluatorName);
        return mapRound(roundRepository.save(round));
    }

    public List<EvaluationDto.ScoreResponse> getScoresByRound(Long roundId) {
        return scoreRepository.findByRoundId(roundId).stream().map(this::mapScore).toList();
    }

    public List<EvaluationDto.ScoreResponse> getScoresByParticipant(Long participantId) {
        return scoreRepository.findByParticipantId(participantId).stream().map(this::mapScore).toList();
    }

    @Transactional
    public EvaluationDto.ScoreResponse submitScore(Long roundId, EvaluationDto.SubmitScoreRequest req) {
        EvaluationRound round = roundRepository.findById(roundId)
                .orElseThrow(() -> new RuntimeException("Round not found"));

        ParticipantScore score = scoreRepository
                .findByRoundIdAndParticipantId(roundId, req.getParticipantId())
                .orElse(ParticipantScore.builder().round(round)
                        .participantId(req.getParticipantId()).build());

        score.setParticipantName(req.getParticipantName());
        score.setParticipantEmail(req.getParticipantEmail());
        score.setScore(req.getScore());
        score.setMaxScore(req.getMaxScore() != null ? req.getMaxScore() : 100.0);
        score.setComments(req.getComments());
        score.setStatus(ScoreStatus.SUBMITTED);
        return mapScore(scoreRepository.save(score));
    }

    private EvaluationDto.EvaluationResponse mapEval(Evaluation e) {
        EvaluationDto.EvaluationResponse r = new EvaluationDto.EvaluationResponse();
        r.setId(e.getId()); r.setTitle(e.getTitle());
        r.setBatchId(e.getBatchId()); r.setBatchName(e.getBatchName());
        r.setTechnologyId(e.getTechnologyId()); r.setTechnologyName(e.getTechnologyName());
        r.setTotalRounds(e.getTotalRounds()); r.setActive(e.isActive());
        r.setCreatedAt(e.getCreatedAt());
        r.setRounds(roundRepository.findByEvaluationIdOrderByRoundNumberAsc(e.getId())
                .stream().map(this::mapRound).toList());
        return r;
    }

    private EvaluationDto.RoundResponse mapRound(EvaluationRound rnd) {
        EvaluationDto.RoundResponse r = new EvaluationDto.RoundResponse();
        r.setId(rnd.getId());
        r.setEvaluationId(rnd.getEvaluation() != null ? rnd.getEvaluation().getId() : null);
        r.setRoundNumber(rnd.getRoundNumber()); r.setRoundName(rnd.getRoundName());
        r.setEvaluatorId(rnd.getEvaluatorId()); r.setEvaluatorName(rnd.getEvaluatorName());
        r.setActive(rnd.isActive()); r.setCreatedAt(rnd.getCreatedAt());
        List<ParticipantScore> scores = scoreRepository.findByRoundId(rnd.getId());
        r.setScores(scores.stream().map(this::mapScore).toList());
        if (!scores.isEmpty()) {
            double avg = scores.stream().filter(s -> s.getScore() != null)
                    .mapToDouble(ParticipantScore::getScore).average().orElse(0.0);
            r.setAverageScore(Math.round(avg * 100.0) / 100.0);
        }
        return r;
    }

    private EvaluationDto.ScoreResponse mapScore(ParticipantScore s) {
        EvaluationDto.ScoreResponse r = new EvaluationDto.ScoreResponse();
        r.setId(s.getId());
        r.setRoundId(s.getRound() != null ? s.getRound().getId() : null);
        r.setParticipantId(s.getParticipantId()); r.setParticipantName(s.getParticipantName());
        r.setParticipantEmail(s.getParticipantEmail()); r.setScore(s.getScore());
        r.setMaxScore(s.getMaxScore()); r.setComments(s.getComments());
        r.setStatus(s.getStatus()); r.setCreatedAt(s.getCreatedAt());
        return r;
    }
}
