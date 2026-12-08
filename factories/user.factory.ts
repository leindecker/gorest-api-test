import { randomUUID } from 'node:crypto';
import type { CreateUserRequestDto } from '../dtos/user.dto';

/** Builds a valid `POST /users` payload with a unique email; `overrides` replace any field. */
export function buildCreateUserRequest(overrides: Partial<CreateUserRequestDto> = {}): CreateUserRequestDto {
  const uniqueId = randomUUID().slice(0, 8);

  return {
    name: `Playwright Test User ${uniqueId}`,
    email: `playwright.user.${uniqueId}@example.com`,
    status: 'active',
    ...overrides,
  };
}
