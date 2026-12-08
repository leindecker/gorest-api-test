import { test, expect } from '../fixtures/api.fixture';
import type { UserResponseDto } from '../dtos/user.dto';
import { buildCreateUserRequest } from '../factories/user.factory';
import { validateUserResponse, validateUsersResponse } from '../schemas/user.schema';

const PAGE_SIZE = 10;

test.describe('GET /users', () => {
  test('should return 200 and 10 users', async ({ usersService }) => {
    const response = await usersService.list(PAGE_SIZE);

    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const body = await response.json();
    expect(body.data).toHaveLength(PAGE_SIZE);
  });

  test('should match the response contract', async ({ usersService }) => {
    const response = await usersService.list(PAGE_SIZE);
    expect(response.status()).toBe(200);

    const body: unknown = await response.json();
    const { valid, errors } = validateUsersResponse(body);

    expect(valid, `Contract errors:\n${errors}`).toBe(true);
  });

  test('should point to the next page', async ({ usersService }) => {
    const response = await usersService.list(PAGE_SIZE);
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

test.describe('POST /users', () => {
  test('should create a user', async ({ usersService, createdUserIds}) => {
    const payload = buildCreateUserRequest();

    const response = await usersService.create(payload);
    expect(response.status()).toBe(201);
    expect(response.headers()['content-type']).toContain('application/json');

    const body: unknown = await response.json();
    const { valid, errors } = validateUserResponse(body);
    expect(valid, `Contract errors:\n${errors}`).toBe(true);

    // Safe: the schema above already proved the shape.
    const user = body as UserResponseDto;
    createdUserIds.push(user.id);

    expect(user).toMatchObject({
      name: payload.name,
      email: payload.email,
      status: payload.status,
      read_only: false,
    });
    expect(response.headers()['location']).toContain(`/users/${user.id}`);
  });
});
