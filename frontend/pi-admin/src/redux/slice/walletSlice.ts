import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Define wallet types
interface RecipientAddress {
  id: number;
  walletId: number;
  address: string;
  label: string;
  isDefault: boolean;
  createdAt: string;
}

interface Wallet {
  id: number;
  userId: number;
  name: string;
  recipientAddresses: RecipientAddress[];
  createdAt: string;
  updatedAt: string;
}

// Define the wallet state type
interface WalletState {
  wallets: Wallet[];
  currentWallet: Wallet | null;
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: WalletState = {
  wallets: [],
  currentWallet: null,
  isLoading: false,
  error: null,
};

// Create the wallet slice
const walletSlice = createSlice({
  name: 'wallet',
  initialState,
  reducers: {
    // Fetch wallets request action
    fetchWalletsRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Fetch wallets success action
    fetchWalletsSuccess: (state, action: PayloadAction<Wallet[]>) => {
      state.isLoading = false;
      state.wallets = action.payload;
      state.error = null;
    },
    // Fetch wallets failure action
    fetchWalletsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Set current wallet action
    setCurrentWallet: (state, action: PayloadAction<Wallet>) => {
      state.currentWallet = action.payload;
    },
    // Clear current wallet action
    clearCurrentWallet: (state) => {
      state.currentWallet = null;
    },
    // Create wallet request action
    createWalletRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Create wallet success action
    createWalletSuccess: (state, action: PayloadAction<Wallet>) => {
      state.isLoading = false;
      state.wallets.push(action.payload);
      state.currentWallet = action.payload;
      state.error = null;
    },
    // Create wallet failure action
    createWalletFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Update wallet request action
    updateWalletRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Update wallet success action
    updateWalletSuccess: (state, action: PayloadAction<Wallet>) => {
      state.isLoading = false;
      const index = state.wallets.findIndex(wallet => wallet.id === action.payload.id);
      if (index !== -1) {
        state.wallets[index] = action.payload;
      }
      if (state.currentWallet && state.currentWallet.id === action.payload.id) {
        state.currentWallet = action.payload;
      }
      state.error = null;
    },
    // Update wallet failure action
    updateWalletFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Delete wallet request action
    deleteWalletRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Delete wallet success action
    deleteWalletSuccess: (state, action: PayloadAction<number>) => {
      state.isLoading = false;
      state.wallets = state.wallets.filter(wallet => wallet.id !== action.payload);
      if (state.currentWallet && state.currentWallet.id === action.payload) {
        state.currentWallet = null;
      }
      state.error = null;
    },
    // Delete wallet failure action
    deleteWalletFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Add recipient address request action
    addRecipientAddressRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Add recipient address success action
    addRecipientAddressSuccess: (state, action: PayloadAction<{ walletId: number, address: RecipientAddress }>) => {
      state.isLoading = false;
      const { walletId, address } = action.payload;
      
      // Update in wallets array
      const walletIndex = state.wallets.findIndex(wallet => wallet.id === walletId);
      if (walletIndex !== -1) {
        // If address is set as default, update other addresses
        if (address.isDefault) {
          state.wallets[walletIndex].recipientAddresses.forEach(addr => {
            addr.isDefault = addr.id === address.id;
          });
        }
        
        // Add new address or update existing
        const addressIndex = state.wallets[walletIndex].recipientAddresses.findIndex(addr => addr.id === address.id);
        if (addressIndex !== -1) {
          state.wallets[walletIndex].recipientAddresses[addressIndex] = address;
        } else {
          state.wallets[walletIndex].recipientAddresses.push(address);
        }
      }
      
      // Update in currentWallet if applicable
      if (state.currentWallet && state.currentWallet.id === walletId) {
        // If address is set as default, update other addresses
        if (address.isDefault) {
          state.currentWallet.recipientAddresses.forEach(addr => {
            addr.isDefault = addr.id === address.id;
          });
        }
        
        // Add new address or update existing
        const addressIndex = state.currentWallet.recipientAddresses.findIndex(addr => addr.id === address.id);
        if (addressIndex !== -1) {
          state.currentWallet.recipientAddresses[addressIndex] = address;
        } else {
          state.currentWallet.recipientAddresses.push(address);
        }
      }
      
      state.error = null;
    },
    // Add recipient address failure action
    addRecipientAddressFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Clear error action
    clearError: (state) => {
      state.error = null;
    },
  },
});

// Export actions
export const {
  fetchWalletsRequest,
  fetchWalletsSuccess,
  fetchWalletsFailure,
  setCurrentWallet,
  clearCurrentWallet,
  createWalletRequest,
  createWalletSuccess,
  createWalletFailure,
  updateWalletRequest,
  updateWalletSuccess,
  updateWalletFailure,
  deleteWalletRequest,
  deleteWalletSuccess,
  deleteWalletFailure,
  addRecipientAddressRequest,
  addRecipientAddressSuccess,
  addRecipientAddressFailure,
  clearError,
} = walletSlice.actions;

// Export selectors
export const selectWallets = (state: RootState) => state.wallet.wallets;
export const selectCurrentWallet = (state: RootState) => state.wallet.currentWallet;
export const selectWalletIsLoading = (state: RootState) => state.wallet.isLoading;
export const selectWalletError = (state: RootState) => state.wallet.error;

// Export reducer
export default walletSlice.reducer;
