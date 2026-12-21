import { Page, Locator, expect } from '@playwright/test';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** Page Object mẫu. Locator ưu tiên role/label/testId (xem playwright-rules.md). */
export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly message: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByTestId('email');
    this.password = page.getByTestId('password');
    this.submit = page.getByTestId('submit');
    this.message = page.getByTestId('message');
  }

  /** BASE_URL nếu có, ngược lại mở trang demo đi kèm. */
  async open(): Promise<this> {
    const url = process.env.BASE_URL || pathToFileURL(path.join(__dirname, '..', 'demo-login.html')).href;
    await this.page.goto(url);
    await expect(this.email).toBeVisible();
    return this;
  }

  async login(email: string, password: string): Promise<this> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
    return this;
  }
}
