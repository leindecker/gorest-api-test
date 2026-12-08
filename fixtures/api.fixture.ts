import { test as base, expect } from '@playwright/test';
import { UsersService } from '../services/users.service';

interface ApiFixtures {
  usersService: UsersService;
  /** Users whose ids are pushed here are deleted after the test. */
  createdUserIds: string[];
}

export const test = base.extend<ApiFixtures>({
  usersService: async ({ request }, use) => {
    const token = process.env.GOREST_TOKEN;
    if (!token) {
      throw new Error('GOREST_TOKEN is not set. Add it to .env (see .env.example) or export it in the shell.');
    }
    await use(new UsersService(request, token));
  },

  createdUserIds: async ({ usersService }, use) => {
    const ids: string[] = [];
    await use(ids);
    for (const id of ids) {
      const response = await usersService.delete(id);
      expect.soft(response.status(), `cleanup: DELETE users/${id}`).toBe(204);
    }
  },
});

export { expect };
