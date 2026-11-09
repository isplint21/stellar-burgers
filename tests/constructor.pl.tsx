import { test, expect } from '@playwright/test';

test.describe('Конструктор бургера', () => {
  test.beforeEach(async ({ page, context }) => {
    await page.routeFromHAR('tests/hars/ingredients.har', {
      url: '**/api/**',
      update: false,
    });

    await context.addCookies([{ name: 'accessToken', value: 'fake-token', domain: 'localhost', path: '/' }]);
    await page.addInitScript(() => localStorage.setItem('refreshToken', 'fake-token'));

    await page.goto('/');
  });

  test('должен добавлять булку в конструктор при клике', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    
   const bunCard = page.getByRole('listitem').filter({ hasText: bunName });
    await expect(bunCard).toBeVisible();
    
    await bunCard.hover();
    await bunCard.getByRole('button', { name: /добавить/i }).click();
    
    await expect(page.getByText('2510')).toBeVisible();
    
    const constructorElements = page.locator('.constructor-element');
    await expect(constructorElements.first()).toContainText(bunName);
    await expect(constructorElements.last()).toContainText(bunName);
  });

  test('должен открывать модальное окно с деталями ингредиента', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    await page.getByText(bunName).click();
    
    const modal = page.getByTestId('modal');
    
    await expect(modal.getByText('Детали ингредиента')).toBeVisible();
    await expect(modal.getByRole('heading', { name: bunName })).toBeVisible();
  });

  test('должен закрывать модальное окно по клику на крестик', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    await page.getByText(bunName).click();
    
    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    
    await page.getByTestId('close-button').click();
    
    await expect(modal).not.toBeVisible();
  });

  test('должен закрывать модальное окно по клику на оверлей', async ({ page }) => {
    const bunName = 'Краторная булка N-200i';
    await page.getByText(bunName).click();
    
    const modal = page.getByTestId('modal');
    await expect(modal).toBeVisible();
    
    const overlay = page.locator('[class*="modal-overlay"]');
    await overlay.click({ position: { x: 10, y: 10 } });
    
    await expect(modal).not.toBeVisible();
  });

  test('должен оформлять заказ и очищать конструктор', async ({ page }) => {
    await page.reload();
    await expect(page.getByText('Краторная булка N-200i').first()).toBeVisible();

    const constructorElements = page.locator('.constructor-element');
    await expect(constructorElements).toHaveCount(0); 

    const bunCard = page.getByRole('listitem').filter({ hasText: 'Краторная булка N-200i' });
    await bunCard.hover();
    await bunCard.getByRole('button', { name: /добавить/i }).click();

    const mainCard = page.getByRole('listitem').filter({ hasText: 'Биокотлета из марсианской Магнолии' });
    await mainCard.hover();
    await mainCard.getByRole('button', { name: /добавить/i }).click();

    await page.getByRole('button', { name: /оформить заказ/i }).click();

    const orderModal = page.getByTestId('modal');
    await expect(orderModal.getByText('12345')).toBeVisible();

    await page.getByTestId('close-button').click();
    await expect(orderModal).not.toBeVisible();

    await expect(page.getByText('0', { exact: true })).toBeVisible();
    await expect(constructorElements).toHaveCount(0); 
  });
});