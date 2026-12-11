import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

// Tham so hoa tai khoan qua bien moi truong de chay lai voi problem_user
const TEST_USER = process.env.TEST_USER ?? 'standard_user';
const TEST_PASS = process.env.TEST_PASS ?? 'secret_sauce';

test.describe('Swag Labs Smoke Test Suite (COMP1307 - Buoi 10)', () => {
  test('1. Dang nhap thanh cong', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs(TEST_USER, TEST_PASS);

    await expect(page).toHaveURL(/\/inventory\.html$/);
  });

  test('2. Tai khoan bi khoa bi tu choi', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs('locked_out_user', TEST_PASS);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
  });

  test('3. Sai mat khau bi tu choi', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginAs(TEST_USER, 'wrong_password');

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username and password do not match');
  });

  test('4. Sap xep gia thap -> cao', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.loginAs(TEST_USER, TEST_PASS);
    await inventoryPage.sortBy('lohi');

    const prices = await inventoryPage.getPrices();
    const sortedPrices = [...prices].sort((a, b) => a - b);
    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual(sortedPrices);
  });

  test('5. Them 2 san pham vao gio, gio hien 2', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.goto();
    await loginPage.loginAs(TEST_USER, TEST_PASS);
    await inventoryPage.addItemBySlug('sauce-labs-backpack');
    await inventoryPage.addItemBySlug('sauce-labs-bike-light');

    await expect(inventoryPage.cartBadge).toHaveText('2');
  });

  test('6. Xoa san pham khoi gio', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await loginPage.goto();
    await loginPage.loginAs(TEST_USER, TEST_PASS);
    await inventoryPage.addItemBySlug('sauce-labs-backpack');
    await inventoryPage.addItemBySlug('sauce-labs-bike-light');
    await expect(inventoryPage.cartBadge).toHaveText('2');

    // Xoa 1 san pham ngay tren trang Inventory
    await inventoryPage.removeItemBySlug('sauce-labs-backpack');
    await expect(inventoryPage.cartBadge).toHaveText('1');

    // Kiem tra trong trang Cart chi con 1 san pham
    await inventoryPage.openCart();
    await expect(cartPage.cartItems).toHaveCount(1);
  });

  test('7. Thanh toan thieu Postal Code bao loi', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.loginAs(TEST_USER, TEST_PASS);
    await inventoryPage.addItemBySlug('sauce-labs-backpack');
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerInfo('Nguyen', 'An', '');
    await checkoutPage.continue();

    await expect(checkoutPage.errorMessage).toBeVisible();
    await expect(checkoutPage.errorMessage).toContainText('Error: Postal Code is required');
  });

  test('8. Mua hang dau-cuoi, kiem tra tong tien', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);

    await loginPage.goto();
    await loginPage.loginAs(TEST_USER, TEST_PASS);

    // Them Backpack ($29.99) + Bike Light ($9.99) = $39.98; Tax 8% = $3.20; Total = $43.18
    await inventoryPage.addItemBySlug('sauce-labs-backpack');
    await inventoryPage.addItemBySlug('sauce-labs-bike-light');
    await inventoryPage.openCart();
    await cartPage.proceedToCheckout();

    await checkoutPage.fillCustomerInfo('Nguyen', 'An', '700000');
    await checkoutPage.continue();

    await expect(checkoutPage.subtotalLabel).toHaveText('Item total: $39.98');
    await expect(checkoutPage.taxLabel).toHaveText('Tax: $3.20');
    await expect(checkoutPage.totalLabel).toHaveText('Total: $43.18');

    await checkoutPage.finish();
    await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
  });
});
