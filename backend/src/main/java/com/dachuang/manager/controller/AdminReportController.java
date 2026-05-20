package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.ReportOverviewVO;
import com.dachuang.manager.service.OperationLogService;
import com.dachuang.manager.service.ReportService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@RestController
@RequestMapping("/api/admin/report")
public class AdminReportController {

    private final ReportService reportService;
    private final OperationLogService operationLogService;

    public AdminReportController(ReportService reportService, OperationLogService operationLogService) {
        this.reportService = reportService;
        this.operationLogService = operationLogService;
    }

    @GetMapping("/overview")
    public ApiResponse<ReportOverviewVO> overview(@RequestParam(required = false) Integer year,
                                                  @RequestParam(required = false) String collegeName,
                                                  @RequestParam(required = false) String levelCode) {
        return ApiResponse.success(reportService.overview(year, collegeName, levelCode));
    }

    @GetMapping("/export/excel")
    public ResponseEntity<byte[]> exportExcel(@RequestParam(required = false) Integer year,
                                              @RequestParam(required = false) String collegeName,
                                              @RequestParam(required = false) String levelCode,
                                              Authentication authentication,
                                              HttpServletRequest request) {
        byte[] content = reportService.exportOverviewExcel(year, collegeName, levelCode);
        String fileName = "project-report-" + LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss")) + ".xlsx";

        operationLogService.log(
                "REPORT",
                authentication.getName(),
                "EXPORT_EXCEL",
                request.getRequestURI(),
                "year=" + year + ",collegeName=" + collegeName + ",levelCode=" + levelCode,
                200
        );

        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(fileName, StandardCharsets.UTF_8)
                .build();

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"))
                .body(content);
    }
}

