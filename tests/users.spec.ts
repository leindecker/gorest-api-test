import { test, expect } from '@playwright/test';
import { validateUsersResponse } from '../schemas/user.schema';

const PAGE_SIZE = 10;

test.describe('GET /users', () => {
  test('should return 200 and 10 users', async ({ request }) => {
    const response = await request.get('users', { params: { 'page[size]': PAGE_SIZE } });

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.data).toHaveLength(PAGE_SIZE);
  });

  test('should match the response contract', async ({ request }) => {
    const response = await request.get('users', { params: { 'page[size]': PAGE_SIZE } });
    expect(response.status()).toBe(200);

    const body: unknown = await response.json();
    const { valid, errors } = validateUsersResponse(body);

    expect(valid, `Contract errors:\n${errors}`).toBe(true);
  });

  test('should point to the next page', async ({ request }) => {
    const response = await request.get('users', { params: { 'page[size]': PAGE_SIZE } });
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.meta.has_more).toBe(true);
    expect(typeof body.meta.next_cursor).toBe('string');
    expect(body.meta.next_cursor.length).toBeGreaterThan(0);

    const link = response.headers()['link'];
    expect(link).toContain('rel="next"');
    expect(link).toContain(`page%5Bsize%5D=${PAGE_SIZE}`);
  });
});
