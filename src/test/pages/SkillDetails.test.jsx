import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { SkillDetails } from '../../features/booking';
import { walletReducer } from '../../features/wallet';
import * as api from '../../services/api';

vi.mock('../../features/auth', () => ({
  useAuth: () => ({
    user: { id: 'usr_101', name: 'Aarav Sharma', email: 'aarav@college.edu' },
    isAuthenticated: true,
  }),
}));

function renderSkillDetails(skillId = '3', initialCredits = 4.5) {
  const testStore = configureStore({
    reducer: { wallet: walletReducer },
    preloadedState: {
      wallet: {
        id: 'wal_101',
        userId: 'usr_101',
        credits: initialCredits,
        transactions: [],
        status: 'succeeded',
        error: null,
      },
    },
  });

  render(
    <Provider store={testStore}>
      <MemoryRouter initialEntries={[`/skill/${skillId}`]}>
        <Routes>
          <Route path="/skill/:id" element={<SkillDetails />} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );

  return testStore;
}

describe('SkillDetails Booking Workflow', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('books another user skill and updates Redux balance and confirmation UI', async () => {
    const user = userEvent.setup();
    let currentCredits = 4.5;

    vi.spyOn(api, 'get').mockImplementation(async (endpoint) => {
      if (endpoint === '/skills/3') {
        return {
          id: 3,
          name: 'Acoustic Guitar Basics',
          description: 'Learn essential guitar chords.',
          category: 'Music',
          level: 'Beginner',
          teacherId: 'usr_104',
          teacher: 'David Miller',
          creditsPerHour: 1.0,
          availability: 'Weekends (11:00 AM - 1:00 PM)',
        };
      }
      if (endpoint.startsWith('/skills?category=')) {
        return [];
      }
      if (endpoint.startsWith('/wallets?userId=')) {
        return [
          {
            id: 'wal_101',
            userId: 'usr_101',
            credits: currentCredits,
            transactions: [],
          },
        ];
      }
      return [];
    });

    vi.spyOn(api, 'post').mockResolvedValue({
      id: 'sess_101',
      skillId: 3,
      studentId: 'usr_101',
      teacherId: 'usr_104',
      creditsCost: 1.0,
      status: 'confirmed',
    });
    vi.spyOn(api, 'patch').mockImplementation(async (_url, body) => {
      currentCredits = body.credits;
      return {
        id: 'wal_101',
        userId: 'usr_101',
        credits: body.credits,
        transactions: body.transactions,
      };
    });

    const store = renderSkillDetails('3', 4.5);

    const bookButton = await screen.findByRole('button', {
      name: /Book this session/i,
    });
    await user.click(bookButton);

    expect(
      await screen.findByText(/You're all set! Your session is booked\./i)
    ).toBeInTheDocument();
    expect(store.getState().wallet.credits).toBe(3.5);
  });

  it('prevents self-booking when teacherId matches logged-in user', async () => {
    vi.spyOn(api, 'get').mockImplementation(async (endpoint) => {
      if (endpoint === '/skills/7') {
        return {
          id: 7,
          name: 'Basics of C programming',
          description: 'Learn C basics.',
          category: 'Programming',
          level: 'Beginner',
          teacherId: 'usr_101',
          teacher: 'Aarav Sharma',
          creditsPerHour: 1.0,
          availability: 'Sat & Sun',
        };
      }
      return [];
    });

    renderSkillDetails('7', 4.5);

    expect(
      await screen.findByText(/You cannot book your own skill listing\./i)
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /Book this session/i })
    ).toBeDisabled();
  });
});
