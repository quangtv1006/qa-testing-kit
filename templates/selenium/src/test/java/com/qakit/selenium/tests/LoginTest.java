package com.qakit.selenium.tests;

import com.qakit.selenium.pages.LoginPage;
import org.testng.Assert;
import org.testng.annotations.Test;

import java.util.UUID;

/**
 * SAMPLE: chạy trên trang demo đi kèm. Tên method chứa TC ID theo quy ước của kit
 * ({PROJECT}_{MODULE}_TC_{NNN}); khi dùng cho dự án thật, thay SAMPLE_LOGIN bằng ID thật
 * từ test-cases.md. Mật khẩu sinh lúc chạy, không lưu credential trong code.
 */
public class LoginTest extends BaseTest {

    private static String randomPassword() {
        return "Pw!" + UUID.randomUUID().toString().substring(0, 12);
    }

    @Test
    public void testSAMPLE_LOGIN_TC_001_validLogin() {
        LoginPage page = new LoginPage(driver).open().login("demo_user_01@example.test", randomPassword());
        Assert.assertEquals(page.message(), "Đăng nhập thành công");
    }

    @Test
    public void testSAMPLE_LOGIN_TC_002_emptyEmail() {
        LoginPage page = new LoginPage(driver).open().login("", randomPassword());
        Assert.assertEquals(page.message(), "Vui lòng nhập email");
    }

    @Test
    public void testSAMPLE_LOGIN_TC_003_shortPassword() {
        LoginPage page = new LoginPage(driver).open().login("demo_user_01@example.test", "short");
        Assert.assertEquals(page.message(), "Mật khẩu tối thiểu 8 ký tự");
    }
}
