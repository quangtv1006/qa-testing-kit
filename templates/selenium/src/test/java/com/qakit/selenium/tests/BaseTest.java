package com.qakit.selenium.tests;

import com.qakit.selenium.utils.DriverFactory;
import org.openqa.selenium.OutputType;
import org.openqa.selenium.TakesScreenshot;
import org.openqa.selenium.WebDriver;
import org.testng.ITestResult;
import org.testng.annotations.AfterMethod;
import org.testng.annotations.BeforeMethod;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

public abstract class BaseTest {
    protected WebDriver driver;

    @BeforeMethod
    public void setUp() {
        driver = DriverFactory.create();
    }

    @AfterMethod(alwaysRun = true)
    public void tearDown(ITestResult result) {
        try {
            if (result.getStatus() == ITestResult.FAILURE && driver != null) saveScreenshot(result.getName());
        } finally {
            DriverFactory.quit();
        }
    }

    /** Lưu screenshot vào target/artifacts/ để đính kèm bug report. */
    private void saveScreenshot(String testName) {
        try {
            Path dir = Path.of("target", "artifacts");
            Files.createDirectories(dir);
            String ts = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMdd-HHmmss"));
            byte[] png = ((TakesScreenshot) driver).getScreenshotAs(OutputType.BYTES);
            Files.write(dir.resolve(testName + "_" + ts + ".png"), png);
        } catch (IOException | RuntimeException e) {
            System.err.println("Không lưu được screenshot: " + e.getMessage());
        }
    }
}
