import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Define withdrawal status enum
export enum WithdrawalStatus {
  PENDING = 'PENDING',
  SCHEDULED = 'SCHEDULED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED',
  CANCELLED = 'CANCELLED'
}

// Define withdrawal types
interface WithdrawalAttempt {
  id: number;
  walletId: number;
  recipientAddressId: number;
  amount: number;
  status: WithdrawalStatus;
  scheduledTime?: string;
  startTime?: string;
  endTime?: string;
  resultMessage?: string;
  createdAt: string;
  updatedAt: string;
  wallet?: {
    id: number;
    name: string;
  };
  recipientAddress?: {
    id: number;
    address: string;
    label: string;
  };
}

// Define the withdrawal state type
interface WithdrawalState {
  withdrawals: WithdrawalAttempt[];
  currentWithdrawal: WithdrawalAttempt | null;
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: WithdrawalState = {
  withdrawals: [],
  currentWithdrawal: null,
  isLoading: false,
  error: null,
};

// Create the withdrawal slice
const withdrawalSlice = createSlice({
  name: 'withdrawal',
  initialState,
  reducers: {
    // Fetch withdrawals request action
    fetchWithdrawalsRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Fetch withdrawals success action
    fetchWithdrawalsSuccess: (state, action: PayloadAction<WithdrawalAttempt[]>) => {
      state.isLoading = false;
      state.withdrawals = action.payload;
      state.error = null;
    },
    // Fetch withdrawals failure action
    fetchWithdrawalsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Set current withdrawal action
    setCurrentWithdrawal: (state, action: PayloadAction<WithdrawalAttempt>) => {
      state.currentWithdrawal = action.payload;
    },
    // Clear current withdrawal action
    clearCurrentWithdrawal: (state) => {
      state.currentWithdrawal = null;
    },
    // Schedule withdrawal request action
    scheduleWithdrawalRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Schedule withdrawal success action
    scheduleWithdrawalSuccess: (state, action: PayloadAction<WithdrawalAttempt>) => {
      state.isLoading = false;
      state.withdrawals.push(action.payload);
      state.currentWithdrawal = action.payload;
      state.error = null;
    },
    // Schedule withdrawal failure action
    scheduleWithdrawalFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Trigger withdrawal request action
    triggerWithdrawalRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Trigger withdrawal success action
    triggerWithdrawalSuccess: (state, action: PayloadAction<WithdrawalAttempt>) => {
      state.isLoading = false;
      state.withdrawals.push(action.payload);
      state.currentWithdrawal = action.payload;
      state.error = null;
    },
    // Trigger withdrawal failure action
    triggerWithdrawalFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Cancel withdrawal request action
    cancelWithdrawalRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Cancel withdrawal success action
    cancelWithdrawalSuccess: (state, action: PayloadAction<WithdrawalAttempt>) => {
      state.isLoading = false;
      const index = state.withdrawals.findIndex(withdrawal => withdrawal.id === action.payload.id);
      if (index !== -1) {
        state.withdrawals[index] = action.payload;
      }
      if (state.currentWithdrawal && state.currentWithdrawal.id === action.payload.id) {
        state.currentWithdrawal = action.payload;
      }
      state.error = null;
    },
    // Cancel withdrawal failure action
    cancelWithdrawalFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Update withdrawal status action
    updateWithdrawalStatus: (state, action: PayloadAction<{ id: number; status: WithdrawalStatus; message?: string }>) => {
      const { id, status, message } = action.payload;
      const index = state.withdrawals.findIndex(withdrawal => withdrawal.id === id);
      if (index !== -1) {
        state.withdrawals[index].status = status;
        if (message) {
          state.withdrawals[index].resultMessage = message;
        }
        if (status === WithdrawalStatus.IN_PROGRESS && !state.withdrawals[index].startTime) {
          state.withdrawals[index].startTime = new Date().toISOString();
        }
        if ([WithdrawalStatus.COMPLETED, WithdrawalStatus.FAILED, WithdrawalStatus.CANCELLED].includes(status) && 
            !state.withdrawals[index].endTime) {
          state.withdrawals[index].endTime = new Date().toISOString();
        }
      }
      if (state.currentWithdrawal && state.currentWithdrawal.id === id) {
        state.currentWithdrawal.status = status;
        if (message) {
          state.currentWithdrawal.resultMessage = message;
        }
        if (status === WithdrawalStatus.IN_PROGRESS && !state.currentWithdrawal.startTime) {
          state.currentWithdrawal.startTime = new Date().toISOString();
        }
        if ([WithdrawalStatus.COMPLETED, WithdrawalStatus.FAILED, WithdrawalStatus.CANCELLED].includes(status) && 
            !state.currentWithdrawal.endTime) {
          state.currentWithdrawal.endTime = new Date().toISOString();
        }
      }
    },
    // Clear error action
    clearError: (state) => {
      state.error = null;
    },
  },
});

// Export actions
export const {
  fetchWithdrawalsRequest,
  fetchWithdrawalsSuccess,
  fetchWithdrawalsFailure,
  setCurrentWithdrawal,
  clearCurrentWithdrawal,
  scheduleWithdrawalRequest,
  scheduleWithdrawalSuccess,
  scheduleWithdrawalFailure,
  triggerWithdrawalRequest,
  triggerWithdrawalSuccess,
  triggerWithdrawalFailure,
  cancelWithdrawalRequest,
  cancelWithdrawalSuccess,
  cancelWithdrawalFailure,
  updateWithdrawalStatus,
  clearError,
} = withdrawalSlice.actions;

// Export selectors
export const selectWithdrawals = (state: RootState) => state.withdrawal.withdrawals;
export const selectCurrentWithdrawal = (state: RootState) => state.withdrawal.currentWithdrawal;
export const selectWithdrawalIsLoading = (state: RootState) => state.withdrawal.isLoading;
export const selectWithdrawalError = (state: RootState) => state.withdrawal.error;

// Export reducer
export default withdrawalSlice.reducer;
