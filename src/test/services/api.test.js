import { describe, it, expect, vi, beforeEach } from 'vitest';
import { get, post } from '../../services/api';

describe('API service (src/services/api.js)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('parses successful JSON responses correctly', async () => {
    const mockSkills = [{ id: 1, name: 'Python Fundamentals' }];
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: {
        get: () => 'application/json',
      },
      json: async () => mockSkills,
    });

    const data = await get('/skills');
    expect(data).toEqual(mockSkills);
    expect(global.fetch).toHaveBeenCalledWith(
      'http://localhost:5000/skills',
      expect.objectContaining({ method: 'GET' })
    );
  });

  it('throws an understandable error when HTTP response is not OK', async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      headers: {
        get: () => 'application/json',
      },
      json: async () => ({ message: 'Skill not found' }),
    });

    await expect(get('/skills/999')).rejects.toMatchObject({
      message: 'Skill not found',
      status: 404,
    });
  });

  it('throws a helpful error when the server is unreachable', async () => {
    global.fetch = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(post('/skills', { name: 'Test' })).rejects.toThrow(
      /Unable to reach the HourX API server/i
    );
  });
});
