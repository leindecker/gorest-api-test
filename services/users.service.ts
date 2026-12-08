import type { APIRequestContext, APIResponse } from '@playwright/test';
import type { CreateUserRequestDto } from '../dtos/user.dto';

export class UsersService {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token: string,
  ) {}

  private get authHeaders(): Record<string, string> {
    return { Authorization: `Bearer ${this.token}` };
  }

  list(pageSize: number): Promise<APIResponse> {
    return this.request.get('users', { params: { 'page[size]': pageSize }, headers: this.authHeaders });
  }

  create(payload: CreateUserRequestDto): Promise<APIResponse> {
    return this.request.post('users', { data: payload, headers: this.authHeaders });
  }

  delete(id: string): Promise<APIResponse> {
    return this.request.delete(`users/${id}`, { headers: this.authHeaders });
  }
}
