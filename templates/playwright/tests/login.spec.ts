import { test, expect } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { LoginPage } from './pages/LoginPage';

/**
 * SAMPLE: chạy trên trang demo đi kèm. Tên test chứa TC ID theo quy ước của kit
 * ({PROJECT}_{MODULE}_TC_{NNN}); khi dùng cho dự án thật, thay SAMPLE_LOGIN bằng ID thật
 * từ test-cases.md. Mật khẩu sinh lúc chạy, không lưu credential trong code.
 */
const randomPassword = () => `Pw!${randomUUID().slice(0, 12)}`;

test.describe('Login (SAMPLE)', () => {
  test('[SAMPLE_LOGIN_TC_001] đăng nhập thành công', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.login('demo_user_01@example.test', randomPassword());
    await expect(login.message).toHaveText('Đăng nhập thành công');
  });

  test('[SAMPLE_LOGIN_TC_002] bỏ trống email', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.login('', randomPassword());
    await expect(login.message).toHaveText('Vui lòng nhập email');
  });

  test('[SAMPLE_LOGIN_TC_003] mật khẩu quá ngắn', async ({ page }) => {
    const login = await new LoginPage(page).open();
    await login.login('demo_user_01@example.test', 'short');
    await expect(login.message).toHaveText('Mật khẩu tối thiểu 8 ký tự');
  });
});
