package com.Jawahar.customer_management_backend;

import com.Jawahar.customer_management_backend.service.BulkService;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.io.IOException;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;

@SpringBootTest
public class BulkServiceTest {

    @Autowired
    private BulkService bulkService;

    private byte[] generatedExcelContent;

    @BeforeEach
    void setup() throws IOException {
        try (Workbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream bos = new ByteArrayOutputStream()) {

            Sheet sheet = workbook.createSheet("Customers");
            Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("Name");
            header.createCell(1).setCellValue("NIC");
            header.createCell(2).setCellValue("DOB"); // Matches your 3-column SQL logic

            Row data = sheet.createRow(1);
            data.createCell(0).setCellValue("Jawahar");
            data.createCell(1).setCellValue("991234567V");
            data.createCell(2).setCellValue("1999-01-01");

            workbook.write(bos);
            this.generatedExcelContent = bos.toByteArray();
        }
    }

    @Test
    void testBulkCreate() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                generatedExcelContent
        );

        // Updated method name and handling void return
        assertDoesNotThrow(() -> bulkService.processExcelStreaming(file),
                "Streaming creation should not throw exceptions");
    }

    @Test
    void testBulkUpdate() {
        MockMultipartFile file = new MockMultipartFile(
                "file",
                "test.xlsx",
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                generatedExcelContent
        );

        // Updated method name to match Service[cite: 1]
        assertDoesNotThrow(() -> bulkService.bulkUpdateAdvanced(file),
                "Streaming update should not throw exceptions");
    }
}