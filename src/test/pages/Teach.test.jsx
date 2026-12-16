import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { Teach } from '../../features/teaching';
import { walletReducer } from '../../features/wallet';
import * as api from '../../services/api';

vi.mock('../../features/auth', () => ({
  useAuth: () => ({
    user: { id: 'usr_101', name: 'Aarav Sharma', email: 'aarav@college.edu' },
    isAuthenticated: true,
  }),
}));

function renderTeach() {
  const testStore = configureStore({
    reducer: { wallet: walletReducer },
  });

  return render(
    <Provider store={testStore}>
      <MemoryRouter>
        <Teach />
      </MemoryRouter>
    </Provider>
  );
}

describe('Teach Form Validation and Submission', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('shows required-field validation errors and rejects empty submission', async () => {
    const user = userEvent.setup();
    const postSpy = vi.spyOn(api, 'post');

    renderTeach();

    await user.click(
      screen.getByRole('button', { name: /Publish Skill & Earn \+1 Credit/i })
    );

    expect(
      screen.getByText('Give your skill a clear, memorable title.')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Let learners know when you are typically available.')
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'A little more detail will help learners understand what you offer.'
      )
    ).toBeInTheDocument();
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('disables the submit button while publishing to prevent repeated submissions', async () => {
    const user = userEvent.setup();
    let resolvePost;
    const pendingPost = new Promise((resolve) => {
      resolvePost = resolve;
    });

    const postSpy = vi.spyOn(api, 'post').mockReturnValue(pendingPost);
    vi.spyOn(api, 'get').mockResolvedValue([
      { id: 'wal_101', userId: 'usr_101', credits: 4.5, transactions: [] },
    ]);
    vi.spyOn(api, 'patch').mockResolvedValue({
      id: 'wal_101',
      userId: 'usr_101',
      credits: 5.5,
      transactions: [],
    });

    renderTeach();

    await user.type(screen.getByLabelText(/Skill Title/i), 'Python Basics');
    await user.type(screen.getByLabelText(/Your Availability/i), 'Fri 5 PM');
    await user.type(
      screen.getByLabelText(/Skill Description/i),
      'Introductory Python session.'
    );

    const submitButton = screen.getByRole('button', {
      name: /Publish Skill & Earn \+1 Credit/i,
    });
    await user.click(submitButton);

    // Button becomes disabled while pending and second click does not re-trigger POST
    const loadingButton = screen.getByRole('button', { name: /Publishing\.\.\./i });
    expect(loadingButton).toBeDisabled();
    await user.click(loadingButton);
    expect(postSpy).toHaveBeenCalledTimes(1);

    // Resolve the pending promise cleanly
    resolvePost({
      id: 99,
      name: 'Python Basics',
      teacherId: 'usr_101',
    });

    expect(
      await screen.findByText(/Your skill is ready to meet its first learner!/i)
    ).toBeInTheDocument();
  });

  it('shows an error and keeps form input if skill publication fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'post').mockRejectedValue(new Error('Network unavailable'));

    renderTeach();

    const titleInput = screen.getByLabelText(/Skill Title/i);
    await user.type(titleInput, 'Failed Skill Title');
    await user.type(screen.getByLabelText(/Your Availability/i), 'Mon 6 PM');
    await user.type(
      screen.getByLabelText(/Skill Description/i),
      'Testing failure handling.'
    );

    await user.click(
      screen.getByRole('button', { name: /Publish Skill & Earn \+1 Credit/i })
    );

    expect(await screen.findByText(/Network unavailable/i)).toBeInTheDocument();
    expect(
      screen.queryByText(/Your skill is ready to meet its first learner!/i)
    ).not.toBeInTheDocument();
    expect(titleInput).toHaveValue('Failed Skill Title');
  });
});
