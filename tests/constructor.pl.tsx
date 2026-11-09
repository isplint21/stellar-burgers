import { test, expect } from '@playwright/test';

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page, context }) => {
    await page.routeFromHAR('tests/hars/ingredients.har', {
      url: '**/api/ingredients',
      update: false,
    });
    await page.route('**/api/auth/user', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          user: { email: 'test@example.com', name: 'Test User' },
        }),
      });
    });
    await page.route('**/api/orders', async (route) => {
      if (route.request().method() === 'OPTIONS') {
        await route.fulfill({
          status: 204,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type, Authorization',
          },
        });
      } else {
        await route.fulfill({
          status: 200,
          headers: { 'Access-Control-Allow-Origin': '*' },
          contentType: 'application/json',
          body: JSON.stringify({ success: true, order: { number: 12345 } }),
        });
      }
    });
    await context.addCookies([
      {
        name: 'accessToken',
        value: 'fake-access-token',
        domain: 'localhost',
        path: '/',
      },
    ]);
    await page.addInitScript(() => {
      localStorage.setItem('refreshToken', 'fake-refresh-token');
    });
    await page.goto('/');
  });

  test('должен добавлять булку в конструктор при клике', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    const bunCard = page.getByText(bunName).first();
    await expect(bunCard).toBeVisible();
    await bunCard.hover();
    const addButton = page.getByRole('button', { name: /добавить/i }).first();
    await addButton.click();
    await expect(page.getByText('2510')).toBeVisible();
  });

  test('должен открывать модальное окно с деталями ингредиента', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    await page.getByText(bunName).first().click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible();
    await expect(page.getByRole('heading', { name: bunName })).toBeVisible();
  });

  test('должен закрывать модальное окно по клику на крестик', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    await page.getByText(bunName).first().click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible();
    const closeIcon = page.locator('svg path[d^="M3.29289"]');
    await closeIcon.click();
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible();
  });

  test('должен закрывать модальное окно по клику на оверлей', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    await page.getByText(bunName).first().click();
    await expect(page.getByText('Детали ингредиента')).toBeVisible();
    const overlay = page.locator('[class*="modal-overlay"]');
    await overlay.click({ position: { x: 10, y: 10 } });
    await expect(page.getByText('Детали ингредиента')).not.toBeVisible();
  });

  test('должен оформлять заказ и очищать конструктор', async ({ page }) => {
    await page.getByText('Краторная булка N-200i').first().hover();
    await page.getByRole('button', { name: /добавить/i }).first().click();
    await page.getByText('Биокотлета из марсианской Магнолии').first().hover();
    await page.getByRole('button', { name: /добавить/i }).first().click();
    const orderButton = page.getByRole('button', { name: /оформить заказ/i });
    await orderButton.click();
    await expect(page.getByText('12345')).toBeVisible(); 
    await page.locator('svg path[d^="M3.29289"]').click();
    await expect(page.getByText('0', { exact: true })).toBeVisible();
  });
});