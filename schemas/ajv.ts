import Ajv from 'ajv';
import addFormats from 'ajv-formats';

/** Shared Ajv instance: every schema is compiled once against the same formats. */
export const ajv = new Ajv({ allErrors: true });
addFormats(ajv);
