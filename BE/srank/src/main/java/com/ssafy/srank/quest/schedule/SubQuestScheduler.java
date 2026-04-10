package com.ssafy.srank.quest.schedule;

import com.ssafy.srank.common.metrics.MetricTagValues;
import com.ssafy.srank.common.metrics.QuestMetrics;
import com.ssafy.srank.quest.application.service.SubQuestScheduleService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;

// @Component // AI 스케줄링 비활성화 - DB 직접 데이터 삽입 방식으로 전환. 재활성화 시 @Component 주석 해제
@RequiredArgsConstructor
@Slf4j
public class SubQuestScheduler {

    private final SubQuestScheduleService subQuestScheduleService;
    private final QuestMetrics questMetrics;

//    @Scheduled(cron = "0 50 23 * * *")
//    public void generateDailySubQuests() {
//        long startNanos = System.nanoTime();
//        boolean hasFailure = false;
//        log.info("sub quest daily generation started");
//
//        LocalDateTime questDate = LocalDate.now().plusDays(1).atStartOfDay();
//
//        for (int difficulty = 1; difficulty <= 6; difficulty++) {
//            try {
//                subQuestScheduleService.generateAndSave(difficulty, questDate);
//            } catch (Exception e) {
//                hasFailure = true;
//                log.error("sub quest generation failed difficulty={}", difficulty, e);
//            }
//        }
//
//        questMetrics.recordSchedulerRun(
//                System.nanoTime() - startNanos,
//                "scheduled",
//                hasFailure ? MetricTagValues.RESULT_PARTIAL_FAILURE : MetricTagValues.RESULT_SUCCESS
//        );
//        log.info("sub quest daily generation completed");
//    }
}
