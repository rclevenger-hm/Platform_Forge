import { expect, test } from '@playwright/test';

test('keyboard focus follows architecture edits without leaving the lab', async ({ page }) => {
  await page.goto('./');
  await page.getByRole('button', { name: 'Design Lab', exact: true }).press('Enter');

  const node = name => page.getByRole('button', { name: `${name} node`, exact: true });
  await node('Cache').press('Enter');
  await page.getByRole('button', { name: 'Remove Cache', exact: true }).press('Enter');
  await expect(node('Clients')).toBeFocused();
  await expect(node('Cache')).toHaveCount(0);
  await expect(page.getByText('OVER CAPACITY', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Cache', exact: true }).press('Enter');
  await expect(node('Cache')).toBeFocused();
  await expect(node('Cache')).toHaveAttribute('aria-pressed', 'true');
  const position = await node('Cache').getAttribute('style');
  await page.keyboard.press('ArrowLeft');
  await expect(node('Cache')).not.toHaveAttribute('style', position);

  const paths = page.getByLabel('Architecture connection');
  const connect = page.getByRole('button', { name: 'Connect components' });
  await paths.selectOption('api:cache');
  await connect.press('Enter');
  await expect(paths).toBeFocused();
  await paths.selectOption('cache:database');
  await connect.press('Enter');
  await expect(paths).toBeFocused();
  await expect(page.getByText('WITHIN CAPACITY', { exact: true })).toBeVisible();

  const connections = page.getByText(/Inspect and remove connections/);
  await connections.press('Enter');
  const remove = label => page.getByRole('button', {name: `Remove ${label} connection`, exact: true});
  const first = remove('Clients to Load balancer');
  await first.press('Enter');
  await expect(first).toHaveCount(0);
  await expect(remove('Load balancer to API service')).toBeFocused();
  await expect(page.getByText('OVER CAPACITY', { exact: true })).toBeVisible();

  const last = remove('Cache to Database');
  await last.press('Enter');
  await expect(last).toHaveCount(0);
  await expect(remove('API service to Cache')).toBeFocused();
  const removeButtons = page.getByRole('button', { name: /^Remove .* connection$/ });
  while (await removeButtons.count()) {
    const count = await removeButtons.count();
    await removeButtons.first().press('Enter');
    await expect(removeButtons).toHaveCount(count - 1);
  }
  await expect(connections).toBeFocused();
  await expect(connections).toHaveText('Inspect and remove connections (0)');
});
