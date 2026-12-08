import type { JSONSchemaType } from 'ajv';
import type { UserResponseDto, UsersListResponseDto } from '../dtos/user.dto';
import { ajv } from './ajv';

export const userResponseSchema: JSONSchemaType<UserResponseDto> = {
  type: 'object',
  properties: {
    id: { type: 'string', format: 'uuid' },
    name: { type: 'string', minLength: 1 },
    email: { type: 'string', format: 'email' },
    status: { type: 'string', enum: ['active', 'inactive'] },
    read_only: { type: 'boolean' },
    created_at: { type: 'string', format: 'date-time' },
    updated_at: { type: 'string', format: 'date-time' },
  },
  required: ['id', 'name', 'email', 'status', 'read_only', 'created_at', 'updated_at'],
  additionalProperties: false,
};

export const usersListResponseSchema: JSONSchemaType<UsersListResponseDto> = {
  type: 'object',
  properties: {
    data: { type: 'array', items: userResponseSchema },
    meta: {
      type: 'object',
      properties: {
        has_more: { type: 'boolean' },
        // Ajv's JSONSchemaType only accepts `nullable: true` on optional fields, so required
        // `T | null` fields are typed with `anyOf` + a `null` branch (same runtime semantics).
        next_cursor: { anyOf: [{ type: 'string' }, { type: 'null', nullable: true }] },
        total: { anyOf: [{ type: 'integer' }, { type: 'null', nullable: true }] },
      },
      required: ['has_more', 'next_cursor', 'total'],
      additionalProperties: false,
    },
  },
  required: ['data', 'meta'],
  additionalProperties: false,
};

const validateUser = ajv.compile(userResponseSchema);
const validateUsersList = ajv.compile(usersListResponseSchema);

export interface ValidationResult {
  valid: boolean;
  errors: string;
}

export function validateUserResponse(data: unknown): ValidationResult {
  const valid = validateUser(data);
  return { valid, errors: valid ? '' : ajv.errorsText(validateUser.errors, { separator: '\n', dataVar: 'body' }) };
}

export function validateUsersResponse(data: unknown): ValidationResult {
  const valid = validateUsersList(data);
  return {
    valid,
    errors: valid ? '' : ajv.errorsText(validateUsersList.errors, { separator: '\n', dataVar: 'body' }),
  };
}
