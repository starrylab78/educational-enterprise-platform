package com.platform.evaluation.repository;

import com.platform.evaluation.entity.Evaluation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EvaluationRepository extends JpaRepository<Evaluation, Long> {
    List<Evaluation> findByActiveTrue();
    List<Evaluation> findByTechnologyIdAndActiveTrue(Long technologyId);
    List<Evaluation> findByBatchIdAndActiveTrue(Long batchId);
}
