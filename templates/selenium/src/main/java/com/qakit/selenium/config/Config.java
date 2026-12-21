package com.qakit.selenium.config;

/** Đọc cấu hình từ -D property hoặc biến môi trường. Không lưu credential trong code. */
public final class Config {
    private Config() {}

    public static String browser() {
        return value("browser", "BROWSER", "chrome");
    }

    public static boolean headless() {
        return Boolean.parseBoolean(value("headless", "HEADLESS", "true"));
    }

    /** Rỗng → dùng trang demo đi kèm template. */
    public static String baseUrl() {
        return value("base.url", "BASE_URL", "");
    }

    /** Timeout chờ tối đa (giây) cho smart wait. */
    public static int timeoutSeconds() {
        return Integer.parseInt(value("timeout.seconds", "TIMEOUT_SECONDS", "10"));
    }

    private static String value(String prop, String env, String def) {
        String v = System.getProperty(prop);
        if (v == null || v.isBlank() || v.equals("${" + prop + "}")) v = System.getenv(env);
        return (v == null || v.isBlank()) ? def : v;
    }
}
