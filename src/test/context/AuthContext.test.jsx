import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { AuthProvider, useAuth } from '../../features/auth';
import * as api from '../../services/api';

let latestAuth = null;

function AuthConsumer() {
  const auth = useAuth();
  latestAuth = auth;
  return (
    <div>
      <span data-testid="auth-status">
        {auth.isAuthenticated ? 'authenticated' : 'guest'}
      </span>
      <span data-testid="user-name">{auth.user?.name || 'none'}</span>
    </div>
  );
}

describe('AuthContext Workflows', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    latestAuth = null;
  });

  it('creates one user and one matching wallet on signup without storing password in db', async () => {
    vi.spyOn(api, 'get').mockResolvedValue([]);
    const postSpy = vi
      .spyOn(api, 'post')
      .mockImplementation(async (endpoint, body) => ({ ...body }));

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    let result;
    await act(async () => {
      result = await latestAuth.signup({
        name: 'Neha Gupta',
        email: 'Neha@College.edu',
        password: 'password123',
      });
    });

    expect(result).toEqual({ success: true });
    expect(postSpy).toHaveBeenCalledTimes(2);

    const userPayload = postSpy.mock.calls[0][1];
    const walletPayload = postSpy.mock.calls[1][1];
    expect(userPayload.email).toBe('neha@college.edu');
    expect(userPayload).not.toHaveProperty('password');
    expect(walletPayload.userId).toBe(userPayload.id);
  });

  it('rejects duplicate email signups case-insensitively', async () => {
    vi.spyOn(api, 'get').mockResolvedValue([
      { id: 'usr_101', name: 'Aarav Sharma', email: 'aarav@college.edu' },
    ]);
    const postSpy = vi.spyOn(api, 'post');

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    let result;
    await act(async () => {
      result = await latestAuth.signup({
        name: 'Another Student',
        email: '  AARAV@COLLEGE.EDU  ',
        password: 'password123',
      });
    });

    expect(result.success).toBe(false);
    expect(result.field).toBe('email');
    expect(result.message).toMatch(/already exists/i);
    expect(postSpy).not.toHaveBeenCalled();
  });

  it('logs in with valid credentials, loads db user, and excludes password from React state', async () => {
    const dbUser = {
      id: 'usr_202',
      name: 'Rohan Verma',
      email: 'rohan@college.edu',
      title: 'HourX Student Member',
    };
    localStorage.setItem(
      'user',
      JSON.stringify({ ...dbUser, password: 'secret123' })
    );

    vi.spyOn(api, 'get').mockResolvedValue([dbUser]);

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    let result;
    await act(async () => {
      result = await latestAuth.login('  ROHAN@college.edu ', 'secret123');
    });

    expect(result).toEqual({ success: true });
    expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');
    expect(screen.getByTestId('user-name')).toHaveTextContent('Rohan Verma');
    expect(latestAuth.user.id).toBe('usr_202');
    expect(latestAuth.user).not.toHaveProperty('password');
  });

  it('rejects login with invalid credentials', async () => {
    localStorage.setItem(
      'user',
      JSON.stringify({
        id: 'usr_202',
        name: 'Rohan Verma',
        email: 'rohan@college.edu',
        password: 'secret123',
      })
    );

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    let result;
    await act(async () => {
      result = await latestAuth.login('rohan@college.edu', 'wrong-password');
    });

    expect(result.success).toBe(false);
    expect(result.message).toMatch(/Invalid email or password/i);
    expect(screen.getByTestId('auth-status')).toHaveTextContent('guest');
  });

  it('clears authenticated user state and isLoggedIn flag on logout', async () => {
    const dbUser = {
      id: 'usr_202',
      name: 'Rohan Verma',
      email: 'rohan@college.edu',
    };
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('user', JSON.stringify(dbUser));

    render(
      <AuthProvider>
        <AuthConsumer />
      </AuthProvider>
    );

    expect(screen.getByTestId('auth-status')).toHaveTextContent('authenticated');

    await act(async () => {
      latestAuth.logout();
    });

    expect(screen.getByTestId('auth-status')).toHaveTextContent('guest');
    expect(latestAuth.user).toBeNull();
    expect(localStorage.getItem('isLoggedIn')).toBeNull();
  });
});
