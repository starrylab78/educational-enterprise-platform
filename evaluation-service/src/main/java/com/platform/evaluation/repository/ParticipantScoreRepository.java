package com.platform.evaluation.repository;

import com.platform.evaluation.entity.ParticipantScore;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ParticipantScoreRepository extends JpaRepository<ParticipantScore, Long> {
    List<ParticipantScore> findByRoundId(Long roundId);
    List<ParticipantScore> findByParticipantId(Long participantId);
    Optional<ParticipantScore> findByRoundIdAndParticipantId(Long roundId, Long participantId);

    @Query("SELECT AVG(ps.score) FROM ParticipantScore ps WHERE ps.round.evaluation.id = :evaluationId AND ps.round.roundNumber = :roundNumber")
    Double findAverageScoreByEvaluationAndRound(Long evaluationId, Integer roundNumber);

    @Query("SELECT ps FROM ParticipantScore ps WHERE ps.round.evaluation.technologyId = :technologyId")
    List<ParticipantScore> findByTechnologyId(Long technologyId);
}
