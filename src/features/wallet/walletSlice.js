import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { get, post, patch, remove } from '../../services/api';

/**
 * Fetches the active user's wallet from JSON Server by userId.
 * Keeps Redux Toolkit as the single UI source of truth for wallet state.
 */
export const fetchWallet = createAsyncThunk(
  'wallet/fetchWallet',
  async (userId, { rejectWithValue }) => {
    if (!userId || typeof userId !== 'string' || !userId.trim()) {
      return rejectWithValue('Authenticated user ID is required to load wallet.');
    }
    try {
      const wallets = await get(`/wallets?userId=${encodeURIComponent(userId)}`);
      if (!Array.isArray(wallets) || wallets.length === 0) {
        return rejectWithValue('No wallet record found for this user.');
      }
      return wallets[0];
    } catch (error) {
      return rejectWithValue(error.message || 'Could not load wallet data.');
    }
  }
);

/**
 * Books a learning session and records the corresponding credit deduction.
 *
 * Limitation: JSON Server does not support atomic multi-collection database
 * transactions or server-side business rule enforcement. If the wallet update
 * fails after creating the session, we perform a best-effort DELETE rollback.
 */
export const bookSkillSession = createAsyncThunk(
  'wallet/bookSkillSession',
  async ({ skill, studentId }, { rejectWithValue }) => {
    if (!studentId || typeof studentId !== 'string' || !studentId.trim()) {
      return rejectWithValue('Authenticated user ID is required to book a session.');
    }
    const cost = skill?.creditsPerHour;

    if (typeof cost !== 'number' || !Number.isFinite(cost) || cost <= 0) {
      return rejectWithValue('This skill does not have a valid credit cost.');
    }

    if (skill.teacherId && String(skill.teacherId) === String(studentId)) {
      return rejectWithValue('You cannot book your own skill listing.');
    }

    let createdSession = null;

    try {
      const wallets = await get(
        `/wallets?userId=${encodeURIComponent(studentId)}`
      );
      if (!Array.isArray(wallets) || wallets.length === 0) {
        return rejectWithValue('No wallet record found for your account.');
      }

      const wallet = wallets[0];
      if (
        typeof wallet.credits !== 'number' ||
        !Number.isFinite(wallet.credits) ||
        wallet.credits < cost
      ) {
        return rejectWithValue(
          `Insufficient Time Credits. You need ${cost} ${
            cost === 1 ? 'Credit' : 'Credits'
          }, but your balance is ${wallet.credits ?? 0} Hours.`
        );
      }

      // 1. Create the session record in db.json
      createdSession = await post('/sessions', {
        skillId: skill.id,
        studentId,
        teacherId: skill.teacherId || '',
        creditsCost: cost,
        status: 'confirmed',
        date: skill.availability || 'Scheduled with peer',
      });

      // 2. Deduct credits and prepend transaction in the user's wallet
      const nextCredits = parseFloat((wallet.credits - cost).toFixed(1));
      const newTransaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: 'SPENT',
        amount: cost,
        title: `Booked session: ${skill.name}`,
        skillId: skill.id,
        sessionId: createdSession.id,
        teacher: skill.teacher || '',
        date: new Date().toISOString(),
      };
      const existingTransactions = Array.isArray(wallet.transactions)
        ? wallet.transactions
        : [];

      const updatedWallet = await patch(`/wallets/${wallet.id}`, {
        credits: nextCredits,
        transactions: [newTransaction, ...existingTransactions],
      });

      return { wallet: updatedWallet, session: createdSession };
    } catch (error) {
      // Best-effort rollback if session was created but wallet update failed
      if (createdSession?.id) {
        try {
          await remove(`/sessions/${createdSession.id}`);
        } catch {
          // Ignore rollback failure; original error is still reported
        }
      }
      return rejectWithValue(
        error.message || 'Could not complete your booking. Please try again.'
      );
    }
  }
);

/**
 * Publishes a new skill and awards +1.0 Time Credit to the publisher's wallet.
 *
 * Limitation: JSON Server does not support atomic multi-collection database
 * transactions. If wallet lookup, validation, or PATCH fails after POST /skills,
 * we attempt a best-effort DELETE /skills/:id rollback, which itself can fail.
 */
export const publishSkillAndEarnCredit = createAsyncThunk(
  'wallet/publishSkillAndEarnCredit',
  async ({ skillData, publisherId }, { rejectWithValue }) => {
    if (!publisherId || typeof publisherId !== 'string' || !publisherId.trim()) {
      return rejectWithValue(
        'Authenticated user ID is required to publish a skill and earn credits.'
      );
    }

    const name = skillData?.name?.trim();
    const description = skillData?.description?.trim();
    const category = skillData?.category?.trim();
    const availability = skillData?.availability?.trim();

    if (!name || !description || !category || !availability) {
      return rejectWithValue(
        'Missing required skill fields: name, description, category, and availability are required.'
      );
    }

    let createdSkill = null;

    try {
      // 1. Create the new skill record in db.json
      createdSkill = await post('/skills', {
        ...skillData,
        name,
        description,
        category,
        availability,
        teacherId: publisherId.trim(),
      });

      // 2. Retrieve and validate the publisher's wallet
      const wallets = await get(
        `/wallets?userId=${encodeURIComponent(publisherId.trim())}`
      );
      if (!Array.isArray(wallets) || wallets.length === 0) {
        throw new Error('No wallet record found for your account.');
      }

      const wallet = wallets[0];
      if (
        typeof wallet.credits !== 'number' ||
        !Number.isFinite(wallet.credits) ||
        wallet.credits < 0 ||
        !Array.isArray(wallet.transactions)
      ) {
        throw new Error('Wallet data is invalid and cannot be updated safely.');
      }

      // 3. Prevent duplicate reward transactions for the same skill ID
      const alreadyRewarded = wallet.transactions.some(
        (tx) =>
          tx &&
          tx.type === 'EARNED' &&
          String(tx.skillId) === String(createdSkill.id)
      );
      if (alreadyRewarded) {
        throw new Error('Reward credit has already been recorded for this skill.');
      }

      // 4. Update balance (+1.0) and prepend EARNED transaction in one PATCH
      const nextCredits = parseFloat((wallet.credits + 1.0).toFixed(1));
      const newTransaction = {
        id: `tx_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type: 'EARNED',
        amount: 1.0,
        title: `Published Skill: ${createdSkill.name}`,
        skillId: createdSkill.id,
        date: new Date().toISOString(),
      };

      const updatedWallet = await patch(`/wallets/${wallet.id}`, {
        credits: nextCredits,
        transactions: [newTransaction, ...wallet.transactions],
      });

      return { skill: createdSkill, wallet: updatedWallet };
    } catch (error) {
      let rollbackFailed = false;
      // Best-effort rollback if skill was created but wallet step failed
      if (createdSkill?.id) {
        try {
          await remove(`/skills/${createdSkill.id}`);
        } catch {
          rollbackFailed = true;
        }
      }

      if (rollbackFailed) {
        return rejectWithValue(
          `Wallet update failed (${error.message || 'unknown error'}), and automatic skill rollback also failed for skill ID ${createdSkill.id}. Please check your listings and wallet.`
        );
      }

      return rejectWithValue(
        error.message || 'Could not publish your skill right now. Please try again.'
      );
    }
  }
);

const initialState = {
  id: null,
  userId: null,
  credits: 0,
  transactions: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
};

export const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    resetWallet: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWallet.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchWallet.fulfilled, (state, action) => {
        const wallet = action.payload;
        state.status = 'succeeded';
        state.error = null;
        state.id = wallet.id ?? null;
        state.userId = wallet.userId ?? null;
        state.credits =
          typeof wallet.credits === 'number' && Number.isFinite(wallet.credits)
            ? wallet.credits
            : 0;
        state.transactions = Array.isArray(wallet.transactions)
          ? wallet.transactions
          : [];
      })
      .addCase(fetchWallet.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to load wallet.';
      })
      .addCase(bookSkillSession.fulfilled, (state, action) => {
        const { wallet } = action.payload;
        if (wallet) {
          state.credits =
            typeof wallet.credits === 'number' && Number.isFinite(wallet.credits)
              ? wallet.credits
              : state.credits;
          state.transactions = Array.isArray(wallet.transactions)
            ? wallet.transactions
            : state.transactions;
        }
      })
      .addCase(publishSkillAndEarnCredit.fulfilled, (state, action) => {
        const { wallet } = action.payload;
        if (wallet) {
          state.credits =
            typeof wallet.credits === 'number' && Number.isFinite(wallet.credits)
              ? wallet.credits
              : state.credits;
          state.transactions = Array.isArray(wallet.transactions)
            ? wallet.transactions
            : state.transactions;
        }
      });
  },
});

export const { resetWallet } = walletSlice.actions;

export default walletSlice.reducer;
