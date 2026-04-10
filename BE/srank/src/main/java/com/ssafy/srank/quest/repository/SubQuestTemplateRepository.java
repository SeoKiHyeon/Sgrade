package com.ssafy.srank.quest.repository;

import com.ssafy.srank.quest.domain.entity.SubQuestTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface SubQuestTemplateRepository extends JpaRepository<SubQuestTemplate, Long> {

    // DB 직접 삽입 방식으로 전환 - 날짜 필터 제거하고 전체 활성 퀘스트에서 난이도별 랜덤 5개 조회
    // 재활성화 시 아래 주석 쿼리로 교체
    @Query(value = """
            SELECT * FROM (
                SELECT *, ROW_NUMBER() OVER (PARTITION BY difficulty ORDER BY RANDOM()) AS rn
                FROM sub_quest_template
                WHERE is_active = true
            ) ranked
            WHERE rn <= 5
            ORDER BY difficulty ASC
            """, nativeQuery = true)
    List<SubQuestTemplate> findTodaySubQuests(@Param("today") LocalDate today);

    // 날짜 필터링 버전 - AI 스케줄링 재활성화 시 위 쿼리를 아래로 교체
//    @Query(value = """
//            SELECT * FROM (
//                SELECT *, ROW_NUMBER() OVER (PARTITION BY difficulty ORDER BY RANDOM()) AS rn
//                FROM sub_quest_template
//                WHERE is_active = true
//                AND CAST(quest_date AS DATE) = :today
//            ) ranked
//            WHERE rn <= 5
//            ORDER BY difficulty ASC
//            """, nativeQuery = true)
//    List<SubQuestTemplate> findTodaySubQuests(@Param("today") LocalDate today);
}
