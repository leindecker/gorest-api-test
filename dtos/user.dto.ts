export type UserStatus = 'active' | 'inactive';

/** Request body for `POST /users` (OpenAPI `UserCreate`). */
export interface CreateUserRequestDto {
  name: string;
  email: string;
  status?: UserStatus;
}

/** A user as returned by `GET /users`, `POST /users` and `GET /users/{id}` (OpenAPI `User`). */
export interface UserResponseDto {
  id: string;
  name: string;
  email: string;
  status: UserStatus;
  read_only: boolean;
  created_at: string;
  updated_at: string;
}

export interface UsersMetaDto {
  has_more: boolean;
  next_cursor: string | null;
  total: number | null;
}

/** Response body of `GET /users`. */
export interface UsersListResponseDto {
  data: UserResponseDto[];
  meta: UsersMetaDto;
}
