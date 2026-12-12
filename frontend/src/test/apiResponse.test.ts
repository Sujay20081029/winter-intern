import { describe, expect, it, vi } from 'vitest';
import { readApiJson } from '../lib/apiResponse';

describe('readApiJson', () => {
  it('explains when a deployment returns HTML instead of an API response', async () => {
    const response = {
      json: vi.fn().mockRejectedValue(new SyntaxError("Unexpected token '<'")),
    } as unknown as Response;

    await expect(readApiJson(response)).rejects.toThrow(
      'The backend API is unavailable or /api requests are not routed to it.',
    );
  });

  it('propagates non-JSON parsing failures', async () => {
    const error = new TypeError('Response body is unusable');
    const response = {
      json: vi.fn().mockRejectedValue(error),
    } as unknown as Response;

    await expect(readApiJson(response)).rejects.toBe(error);
  });
});
