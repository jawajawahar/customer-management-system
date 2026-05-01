package com.Jawahar.customer_management_backend.controller;

import com.Jawahar.customer_management_backend.service.BulkService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/bulk")
@CrossOrigin(origins = "http://localhost:5173")
public class BulkController {

    @Autowired
    private BulkService bulkService;

    // =========================
    // 🔥 BULK CREATE
    // =========================
    @PostMapping("/upload")
    public ResponseEntity<String> upload(@RequestParam("file") MultipartFile file) {
        try {
            bulkService.processExcelStreaming(file); // Runs in background via @Async
            return ResponseEntity.accepted().body("Bulk upload of 1,000,000 records started. Processing in background.");
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Failed to start upload: " + e.getMessage());
        }
    }

    // =========================
    // 🔥 BULK UPDATE ADVANCED
    // =========================
    @PostMapping("/update-advanced")
    public ResponseEntity<String> updateAdvanced(@RequestParam("file") MultipartFile file) {
        try {
            bulkService.bulkUpdateAdvanced(file);
            return ResponseEntity.accepted().body("Bulk update process started in the background.");
        } catch (Exception e) {
            return ResponseEntity.status(500).body("Failed to start update: " + e.getMessage());
        }
    }
}