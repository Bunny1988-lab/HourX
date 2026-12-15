// @vitest-environment node
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, beforeAll, afterAll } from 'vitest';

const TEST_PORT = 5099;
const TEST_API_URL = `http://127.0.0.1:${TEST_PORT}`;
const FIXTURE_PATH = path.resolve(
  process.cwd(),
  'src/test/fixtures/test-db.json'
);
const TMP_DB_PATH = path.resolve(
  process.cwd(),
  'src/test/integration/.tmp-test-db.json'
);
const JSON_SERVER_BIN = path.resolve(
  process.cwd(),
  'node_modules/json-server/lib/cli/bin.js'
);

let serverProcess = null;

async function waitForServer(url, timeoutMs = 8000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/skills`);
      if (res.ok) return;
    } catch {
      // Server not ready yet
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Test JSON Server did not start within ${timeoutMs}ms`);
}

async function apiJson(endpoint, options = {}) {
  const response = await fetch(`${TEST_API_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      Connection: 'close',
      ...options.headers,
    },
    ...options,
  });
  const data = await response.json();
  return { status: response.status, ok: response.ok, data };
}

describe.sequential('Real JSON Server API Integration (Isolated Test DB)', () => {
  beforeAll(async () => {
    fs.copyFileSync(FIXTURE_PATH, TMP_DB_PATH);
    serverProcess = spawn(
      process.execPath,
      [JSON_SERVER_BIN, TMP_DB_PATH, '--port', String(TEST_PORT), '--host', '127.0.0.1'],
      { stdio: 'ignore' }
    );
    await waitForServer(TEST_API_URL);
  });

  afterAll(() => {
    if (serverProcess && !serverProcess.killed) {
      serverProcess.kill();
    }
    if (fs.existsSync(TMP_DB_PATH)) {
      fs.unlinkSync(TMP_DB_PATH);
    }
  });

  it('A. Skills: GET collection, GET individual, POST new skill, and verify persistence', async () => {
    const listRes = await apiJson('/skills');
    expect(listRes.status).toBe(200);
    expect(listRes.data).toHaveLength(2);

    const singleRes = await apiJson('/skills/1');
    expect(singleRes.status).toBe(200);
    expect(singleRes.data.name).toBe('Test Python Basics');

    const createRes = await apiJson('/skills', {
      method: 'POST',
      body: JSON.stringify({
        id: 100,
        name: 'Test SQL Basics',
        description: 'Queries and joins.',
        category: 'Programming',
        level: 'Beginner',
        teacherId: 'usr_test_1',
        teacher: 'Test Student One',
        creditsPerHour: 1.0,
        availability: 'Fri 5 PM',
      }),
    });
    expect(createRes.status).toBe(201);

    const refetched = await apiJson('/skills/100');
    expect(refetched.status).toBe(200);
    expect(refetched.data.name).toBe('Test SQL Basics');

    // Clean up created skill
    await fetch(`${TEST_API_URL}/skills/100`, { method: 'DELETE' });
  });

  it('B. Wallets: GET user wallet, PATCH balance & transactions, and verify persistence', async () => {
    const walletRes = await apiJson('/wallets?userId=usr_test_1');
    expect(walletRes.status).toBe(200);
    expect(walletRes.data[0].credits).toBe(4.5);

    const patchRes = await apiJson('/wallets/wal_test_1', {
      method: 'PATCH',
      body: JSON.stringify({
        credits: 5.0,
        transactions: [
          {
            id: 'tx_int_b',
            type: 'EARNED',
            amount: 0.5,
            title: 'Manual test adjustment',
            date: '2026-12-15T12:00:00.000Z',
          },
        ],
      }),
    });
    expect(patchRes.status).toBe(200);

    const refetched = await apiJson('/wallets/wal_test_1');
    expect(refetched.data.credits).toBe(5.0);
    expect(refetched.data.transactions).toHaveLength(1);

    // Reset wallet back to fixture baseline
    await apiJson('/wallets/wal_test_1', {
      method: 'PATCH',
      body: JSON.stringify({ credits: 4.5, transactions: [] }),
    });
  });

  it('C. Skill publication workflow: creates skill, awards +1 credit, and supports DELETE rollback', async () => {
    const skillRes = await apiJson('/skills', {
      method: 'POST',
      body: JSON.stringify({
        id: 101,
        name: 'Test React Hooks',
        description: 'useState and useEffect.',
        category: 'Programming',
        level: 'Intermediate',
        teacherId: 'usr_test_1',
        teacher: 'Test Student One',
        creditsPerHour: 1.0,
        availability: 'Sat 11 AM',
      }),
    });
    expect(skillRes.status).toBe(201);

    const walletPatch = await apiJson('/wallets/wal_test_1', {
      method: 'PATCH',
      body: JSON.stringify({
        credits: 5.5,
        transactions: [
          {
            id: 'tx_int_pub',
            type: 'EARNED',
            amount: 1.0,
            title: 'Published Skill: Test React Hooks',
            skillId: 101,
            date: '2026-12-15T12:05:00.000Z',
          },
        ],
      }),
    });
    expect(walletPatch.status).toBe(200);

    const persistedWallet = await apiJson('/wallets/wal_test_1');
    expect(persistedWallet.data.credits).toBe(5.5);
    expect(persistedWallet.data.transactions[0].skillId).toBe(101);

    // Verify rollback DELETE removes a skill cleanly
    const rollbackRes = await fetch(`${TEST_API_URL}/skills/101`, {
      method: 'DELETE',
    });
    expect(rollbackRes.ok).toBe(true);
    const afterDelete = await fetch(`${TEST_API_URL}/skills/101`);
    expect(afterDelete.status).toBe(404);
  });

  it('D. Session booking workflow: creates session with student/teacher IDs and persists SPENT wallet update', async () => {
    const sessionRes = await apiJson('/sessions', {
      method: 'POST',
      body: JSON.stringify({
        id: 'sess_int_1',
        skillId: 2,
        studentId: 'usr_test_1',
        teacherId: 'usr_test_2',
        creditsCost: 1.5,
        status: 'confirmed',
        date: 'Tue 4 PM',
      }),
    });
    expect(sessionRes.status).toBe(201);

    const walletRes = await apiJson('/wallets/wal_test_1');
    const prevTx = walletRes.data.transactions;

    await apiJson('/wallets/wal_test_1', {
      method: 'PATCH',
      body: JSON.stringify({
        credits: 4.0,
        transactions: [
          {
            id: 'tx_int_book',
            type: 'SPENT',
            amount: 1.5,
            title: 'Booked session: Test Figma Wireframing',
            skillId: 2,
            sessionId: 'sess_int_1',
            date: '2026-12-15T12:10:00.000Z',
          },
          ...prevTx,
        ],
      }),
    });

    const persistedSession = await apiJson('/sessions/sess_int_1');
    expect(persistedSession.status).toBe(200);
    expect(persistedSession.data.studentId).toBe('usr_test_1');
    expect(persistedSession.data.teacherId).toBe('usr_test_2');

    const persistedWallet = await apiJson('/wallets/wal_test_1');
    expect(persistedWallet.data.credits).toBe(4.0);
    expect(persistedWallet.data.transactions[0].sessionId).toBe('sess_int_1');
  });

  it('E. Authentication data: creates and retrieves user and matching wallet without password', async () => {
    const userRes = await apiJson('/users', {
      method: 'POST',
      body: JSON.stringify({
        id: 'usr_test_3',
        name: 'Test Student Three',
        email: 'student3@test.edu',
        title: 'HourX Student Member',
        avatar: '',
        bio: '',
        location: '',
      }),
    });
    expect(userRes.status).toBe(201);

    const walletRes = await apiJson('/wallets', {
      method: 'POST',
      body: JSON.stringify({
        id: 'wal_test_3',
        userId: 'usr_test_3',
        credits: 4.5,
        transactions: [],
      }),
    });
    expect(walletRes.status).toBe(201);

    const fetchedUser = await apiJson('/users/usr_test_3');
    const fetchedWallet = await apiJson('/wallets?userId=usr_test_3');
    expect(fetchedUser.status).toBe(200);
    expect(fetchedUser.data).not.toHaveProperty('password');
    expect(fetchedWallet.data[0].userId).toBe('usr_test_3');
  });
});
