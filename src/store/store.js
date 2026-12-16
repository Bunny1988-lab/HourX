import { configureStore } from '@reduxjs/toolkit';
import { walletReducer } from '../features/wallet';

export const store = configureStore({
  reducer: {
    wallet: walletReducer,
  },
});

export default store;
