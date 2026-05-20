package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.UploadFileVO;
import com.dachuang.manager.service.FileStorageService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/file")
public class FileController {

    private final FileStorageService fileStorageService;

    public FileController(FileStorageService fileStorageService) {
        this.fileStorageService = fileStorageService;
    }

    @PostMapping("/upload")
    public ApiResponse<UploadFileVO> upload(@RequestParam("file") MultipartFile file,
                                            @RequestParam(value = "module", required = false) String module) {
        return ApiResponse.success(fileStorageService.store(file, module));
    }
}
