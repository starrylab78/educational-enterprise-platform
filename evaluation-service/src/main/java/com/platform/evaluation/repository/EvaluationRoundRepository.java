package com.platform.evaluation.repository;

import com.platform.evaluation.entity.EvaluationRound;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EvaluationRoundRepository extends JpaRepository<EvaluationRound, Long> {
    List<EvaluationRound> findByEvaluationIdOrderByRoundNumberAsc(Long evaluationId);
    List<EvaluationRound> findByEvaluatorIdAndActiveTrue(Long evaluatorId);
}
