import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import {
  walletReducer,
  publishSkillAndEarnCredit,
  bookSkillSession,
} from '../../features/wallet';
import * as api from '../../services/api';

function createTestStore() {
  return configureStore({
    reducer: { wallet: walletReducer },
  });
}

describe('walletSlice', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('has the expected initial state', () => {
    const store = createTestStore();
    expect(store.getState().wallet).toEqual({
      id: null,
      userId: null,
      credits: 0,
      transactions: [],
      status: 'idle',
      error: null,
    });
  });

  it('awards +1.0 credit and records an EARNED transaction when publishing a skill', async () => {
    const store = createTestStore();

    vi.spyOn(api, 'post').mockResolvedValue({
      id: 10,
      name: 'Node.js Basics',
      teacherId: 'usr_101',
    });
    vi.spyOn(api, 'get').mockResolvedValue([
      { id: 'wal_101', userId: 'usr_101', credits: 4.5, transactions: [] },
    ]);
    vi.spyOn(api, 'patch').mockImplementation(async (_url, body) => ({
      id: 'wal_101',
      userId: 'usr_101',
      ...body,
    }));

    const result = await store.dispatch(
      publishSkillAndEarnCredit({
        skillData: {
          name: 'Node.js Basics',
          description: 'Learn Express',
          category: 'Programming',
          availability: 'Sat 10 AM',
        },
        publisherId: 'usr_101',
      })
    );

    expect(result.meta.requestStatus).toBe('fulfilled');
    const state = store.getState().wallet;
    expect(state.credits).toBe(5.5);
    expect(state.transactions).toHaveLength(1);
    expect(state.transactions[0]).toMatchObject({
      type: 'EARNED',
      amount: 1.0,
      skillId: 10,
    });
  });

  it('deducts credits and records a SPENT transaction when booking a skill', async () => {
    const store = createTestStore();

    vi.spyOn(api, 'get').mockResolvedValue([
      { id: 'wal_101', userId: 'usr_101', credits: 4.5, transactions: [] },
    ]);
    vi.spyOn(api, 'post').mockResolvedValue({
      id: 'sess_99',
      skillId: 3,
      studentId: 'usr_101',
      teacherId: 'usr_104',
      creditsCost: 1.0,
      status: 'confirmed',
    });
    vi.spyOn(api, 'patch').mockImplementation(async (_url, body) => ({
      id: 'wal_101',
      userId: 'usr_101',
      ...body,
    }));

    const result = await store.dispatch(
      bookSkillSession({
        skill: {
          id: 3,
          name: 'Acoustic Guitar Basics',
          teacherId: 'usr_104',
          teacher: 'David Miller',
          creditsPerHour: 1.0,
          availability: 'Weekends',
        },
        studentId: 'usr_101',
      })
    );

    expect(result.meta.requestStatus).toBe('fulfilled');
    const state = store.getState().wallet;
    expect(state.credits).toBe(3.5);
    expect(state.transactions[0]).toMatchObject({
      type: 'SPENT',
      amount: 1.0,
      skillId: 3,
      sessionId: 'sess_99',
    });
  });

  it('rejects booking when wallet balance is insufficient', async () => {
    const store = createTestStore();

    vi.spyOn(api, 'get').mockResolvedValue([
      { id: 'wal_101', userId: 'usr_101', credits: 0.5, transactions: [] },
    ]);
    const postSpy = vi.spyOn(api, 'post');

    const result = await store.dispatch(
      bookSkillSession({
        skill: {
          id: 2,
          name: 'UI/UX Design in Figma',
          teacherId: 'usr_103',
          creditsPerHour: 1.5,
        },
        studentId: 'usr_101',
      })
    );

    expect(result.meta.requestStatus).toBe('rejected');
    expect(result.payload).toMatch(/Insufficient Time Credits/i);
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('rolls back created skill via DELETE when wallet PATCH fails during publishing', async () => {
    const store = createTestStore();

    vi.spyOn(api, 'post').mockResolvedValue({
      id: 77,
      name: 'Rollback Test Skill',
      teacherId: 'usr_101',
    });
    vi.spyOn(api, 'get').mockResolvedValue([
      { id: 'wal_101', userId: 'usr_101', credits: 4.5, transactions: [] },
    ]);
    vi.spyOn(api, 'patch').mockRejectedValue(new Error('Wallet write failed'));
    const removeSpy = vi.spyOn(api, 'remove').mockResolvedValue({});

    const result = await store.dispatch(
      publishSkillAndEarnCredit({
        skillData: {
          name: 'Rollback Test Skill',
          description: 'Testing rollback',
          category: 'Programming',
          availability: 'Mon 5 PM',
        },
        publisherId: 'usr_101',
      })
    );

    expect(result.meta.requestStatus).toBe('rejected');
    expect(removeSpy).toHaveBeenCalledWith('/skills/77');
    expect(store.getState().wallet.credits).toBe(0);
    expect(store.getState().wallet.transactions).toHaveLength(0);
  });

  it('does not update wallet when skill POST fails', async () => {
    const store = createTestStore();

    vi.spyOn(api, 'post').mockRejectedValue(new Error('Server down'));
    const patchSpy = vi.spyOn(api, 'patch');

    const result = await store.dispatch(
      publishSkillAndEarnCredit({
        skillData: {
          name: 'Failed Skill',
          description: 'Should fail',
          category: 'Programming',
          availability: 'Tue 5 PM',
        },
        publisherId: 'usr_101',
      })
    );

    expect(result.meta.requestStatus).toBe('rejected');
    expect(patchSpy).not.toHaveBeenCalled();
  });

  it('rolls back created session via DELETE when wallet PATCH fails during booking', async () => {
    const store = createTestStore();

    vi.spyOn(api, 'get').mockResolvedValue([
      { id: 'wal_101', userId: 'usr_101', credits: 4.5, transactions: [] },
    ]);
    const postSpy = vi.spyOn(api, 'post').mockResolvedValue({
      id: 'sess_rollback',
      skillId: 3,
      studentId: 'usr_101',
      teacherId: 'usr_104',
      creditsCost: 1.0,
      status: 'confirmed',
    });
    vi.spyOn(api, 'patch').mockRejectedValue(new Error('Wallet PATCH failed'));
    const removeSpy = vi.spyOn(api, 'remove').mockResolvedValue({});

    const result = await store.dispatch(
      bookSkillSession({
        skill: {
          id: 3,
          name: 'Acoustic Guitar Basics',
          teacherId: 'usr_104',
          teacher: 'David Miller',
          creditsPerHour: 1.0,
          availability: 'Weekends',
        },
        studentId: 'usr_101',
      })
    );

    expect(result.meta.requestStatus).toBe('rejected');
    expect(postSpy).toHaveBeenCalledWith(
      '/sessions',
      expect.objectContaining({
        skillId: 3,
        studentId: 'usr_101',
        teacherId: 'usr_104',
      })
    );
    expect(removeSpy).toHaveBeenCalledWith('/sessions/sess_rollback');
  });

  it('prevents booking own skill without creating a session', async () => {
    const store = createTestStore();
    const postSpy = vi.spyOn(api, 'post');

    const result = await store.dispatch(
      bookSkillSession({
        skill: {
          id: 7,
          name: 'My Own Skill',
          teacherId: 'usr_101',
          creditsPerHour: 1.0,
        },
        studentId: 'usr_101',
      })
    );

    expect(result.meta.requestStatus).toBe('rejected');
    expect(result.payload).toMatch(/cannot book your own skill/i);
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('rejects invalid or missing skill credit costs safely', async () => {
    const store = createTestStore();
    const postSpy = vi.spyOn(api, 'post');

    for (const invalidCost of [0, -2, Number.NaN, undefined]) {
      const result = await store.dispatch(
        bookSkillSession({
          skill: {
            id: 5,
            name: 'Invalid Cost Skill',
            teacherId: 'usr_106',
            creditsPerHour: invalidCost,
          },
          studentId: 'usr_101',
        })
      );

      expect(result.meta.requestStatus).toBe('rejected');
      expect(result.payload).toMatch(/valid credit cost/i);
    }

    expect(postSpy).not.toHaveBeenCalled();
  });
});
