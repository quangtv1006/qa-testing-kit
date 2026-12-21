package com.qakit.selenium.pages;

import com.qakit.selenium.config.Config;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;

import java.net.URISyntaxException;
import java.nio.file.Path;

/** Page Object mẫu. Locator ưu tiên data-testid (xem selenium-rules.md). */
public class LoginPage extends BasePage {
    private static final By EMAIL = By.cssSelector("[data-testid='email']");
    private static final By PASSWORD = By.cssSelector("[data-testid='password']");
    private static final By SUBMIT = By.cssSelector("[data-testid='submit']");
    private static final By MESSAGE = By.cssSelector("[data-testid='message']");

    public LoginPage(WebDriver driver) {
        super(driver);
    }

    /** Mở trang đăng nhập: BASE_URL nếu có, ngược lại mở trang demo đi kèm. */
    public LoginPage open() {
        String base = Config.baseUrl();
        driver.get(base.isEmpty() ? demoPageUrl() : base);
        visible(EMAIL);
        return this;
    }

    public LoginPage login(String email, String password) {
        type(EMAIL, email);
        type(PASSWORD, password);
        click(SUBMIT);
        return this;
    }

    public String message() {
        return textOf(MESSAGE);
    }

    private static String demoPageUrl() {
        try {
            var url = LoginPage.class.getClassLoader().getResource("demo-login.html");
            if (url == null) throw new IllegalStateException("Thiếu demo-login.html");
            return Path.of(url.toURI()).toUri().toString();
        } catch (URISyntaxException e) {
            throw new IllegalStateException(e);
        }
    }
}
