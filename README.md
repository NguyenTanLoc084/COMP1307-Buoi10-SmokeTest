# Swag Labs Smoke Test (COMP1307 – Buổi 10)

Bộ kiểm thử smoke test tự động cho [Swag Labs](https://www.saucedemo.com) sử dụng **Playwright (TypeScript)** theo mô hình **Page Object Model (POM)** và tích hợp **GitHub Actions CI**.

## Cấu trúc thư mục

- `pages/LoginPage.ts`: Locator và thao tác trang đăng nhập.
- `pages/InventoryPage.ts`: Sắp xếp giá, thêm/xóa sản phẩm, mở giỏ hàng.
- `pages/CartPage.ts`: Kiểm tra giỏ hàng, xóa sản phẩm, chuyển sang thanh toán.
- `pages/CheckoutPage.ts`: Điền thông tin giao hàng, xác nhận tổng tiền, hoàn tất đơn.
- `tests/smoke.spec.ts`: 8 ca smoke test theo yêu cầu Thực hành 10.1.
- `.github/workflows/playwright.yml`: Workflow CI chạy tự động và lưu artifact báo cáo HTML (Thực hành 10.3).

## Hướng dẫn chạy

```bash
npm install
npx playwright install
```

Chạy trên cả 3 trình duyệt (Chromium, Firefox, WebKit) với `standard_user`:

```bash
npx playwright test
```

Xem báo cáo HTML:

```bash
npx playwright show-report
```

Chạy lại với `problem_user` (PowerShell):

```powershell
$env:TEST_USER="problem_user"; npx playwright test --project=chromium
```

Xem trace khi có ca thất bại:

```bash
npx playwright show-trace test-results/<thu-muc-ca-loi>/trace.zip
```
