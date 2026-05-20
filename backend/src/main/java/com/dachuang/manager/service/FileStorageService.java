package com.dachuang.manager.service;

import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.UploadFileVO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
public class FileStorageService {

    private final Path uploadBaseDir;

    public FileStorageService(@Value("${app.upload.base-dir:./uploads}") String uploadBaseDir) {
        this.uploadBaseDir = Paths.get(uploadBaseDir).toAbsolutePath().normalize();
    }

    public UploadFileVO store(MultipartFile file, String module) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException("上传文件不能为空");
        }
        String moduleDir = normalizeModule(module);
        String originalName = StringUtils.hasText(file.getOriginalFilename()) ? file.getOriginalFilename() : "attachment";
        String extension = extractExtension(originalName);
        String fileName = DateTimeFormatter.ofPattern("yyyyMMddHHmmss").format(LocalDateTime.now())
                + "-" + UUID.randomUUID().toString().replace("-", "")
                + extension;

        Path targetDir = uploadBaseDir.resolve(moduleDir).normalize();
        Path targetFile = targetDir.resolve(fileName).normalize();
        try {
            Files.createDirectories(targetDir);
            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException ex) {
            throw new BusinessException("保存附件失败");
        }

        UploadFileVO vo = new UploadFileVO();
        vo.setFileName(originalName);
        vo.setSize(file.getSize());
        vo.setPath("/uploads/" + moduleDir + "/" + fileName);
        return vo;
    }

    private String normalizeModule(String module) {
        if (!StringUtils.hasText(module)) {
            return "common";
        }
        String normalized = module.trim().toLowerCase().replaceAll("[^a-z0-9_-]", "");
        return StringUtils.hasText(normalized) ? normalized : "common";
    }

    private String extractExtension(String fileName) {
        int idx = fileName.lastIndexOf('.');
        if (idx < 0 || idx == fileName.length() - 1) {
            return "";
        }
        String ext = fileName.substring(idx);
        if (ext.length() > 10) {
            return "";
        }
        return ext;
    }
}
