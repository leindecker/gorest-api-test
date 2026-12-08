import Ajv, { type JSONSchemaType } from 'ajv';
import addFormats from 'ajv-formats';

export interface User {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  read_only: boolean;
  created_at: string;
  updated_at: string;
}

export interface UsersMeta {
  has_more: boolean;
  next_cursor: string | null;
  total: number | null;
}

export interface UsersResponse {
  data: User[];
  meta: UsersMeta;
}

export const usersResponseSchema: JSONSchemaType<UsersResponse> = {
  type: 'object',
  properties: {
    data: {
      type: 'array',
      items: {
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
      },
    },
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

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

const validate = ajv.compile(usersResponseSchema);

export function validateUsersResponse(data: unknown): { valid: boolean; errors: string } {
  const valid = validate(data);
  return {
    valid,
    errors: valid ? '' : ajv.errorsText(validate.errors, { separator: '\n', dataVar: 'body' }),
  };
}
