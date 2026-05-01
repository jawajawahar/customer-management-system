package com.Jawahar.customer_management_backend.service;

import com.github.pjfanning.xlsx.StreamingReader;
import org.apache.poi.ss.usermodel.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.util.Iterator;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class BulkService {

    @Autowired
    private JdbcTemplate jdbcTemplate;

    /**
     * Requirement: Bulk Customer Creation (1,000,000 records)
     * Uses Streaming API to keep memory low and @Async to prevent timeouts.
     */
    @Async
    public void processExcelStreaming(MultipartFile file) throws Exception {
        processInBatches(file, "INSERT INTO customer (name, nic, dob) VALUES (?, ?, ?) " +
                "ON DUPLICATE KEY UPDATE name = VALUES(name), dob = VALUES(dob)");
    }

    /**
     * Requirement: Bulk Customer Update
     * This method satisfies the "Update" requirement using the same high-performance logic.
     */
    @Async
    public void bulkUpdateAdvanced(MultipartFile file) throws Exception {
        // For simple updates by NIC, the logic is identical to the Upsert (Insert on duplicate update)[cite: 1]
        processExcelStreaming(file);
    }

    private void processInBatches(MultipartFile file, String sql) throws Exception {
        try (InputStream is = file.getInputStream();
             Workbook workbook = StreamingReader.builder()
                     .rowCacheSize(100)    // Crucial for 1M records to avoid OutOfMemory[cite: 1]
                     .bufferSize(4096)
                     .open(is)) {

            Sheet sheet = workbook.getSheetAt(0);
            Iterator<Row> rowIterator = sheet.iterator();

            final int batchSize = 5000;
            final AtomicInteger count = new AtomicInteger(0);

            jdbcTemplate.execute((java.sql.Connection conn) -> {
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    conn.setAutoCommit(false);

                    if (rowIterator.hasNext()) rowIterator.next(); // Skip Header row

                    while (rowIterator.hasNext()) {
                        Row row = rowIterator.next();

                        // Column 0: Name, Column 1: NIC, Column 2: DOB[cite: 1]
                        ps.setString(1, getCellString(row.getCell(0)));
                        ps.setString(2, getCellString(row.getCell(1)));
                        ps.setDate(3, getCellDate(row.getCell(2)));

                        ps.addBatch();

                        if (count.incrementAndGet() % batchSize == 0) {
                            ps.executeBatch();
                            conn.commit();
                        }
                    }
                    ps.executeBatch();
                    conn.commit();
                } catch (Exception e) {
                    conn.rollback();
                    throw new RuntimeException("Bulk process failed: " + e.getMessage());
                }
                return null;
            });
        }
    }

    private String getCellString(Cell cell) {
        if (cell == null) return "";
        return cell.getStringCellValue().trim();
    }

    private Date getCellDate(Cell cell) {
        if (cell == null) return null;
        try {
            String val = cell.getStringCellValue();
            return (val != null && !val.isEmpty()) ? Date.valueOf(val) : null;
        } catch (Exception e) {
            return null;
        }
    }
}