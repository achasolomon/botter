import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Define the authentication state type
interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: {
    id: number | null;
    email: string | null;
    firstName: string | null;
    lastName: string | null;
    roles: string[];
  };
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

// Initial state
const initialState: AuthState = {
  token: null,
  refreshToken: null,
  user: {
    id: null,
    email: null,
    firstName: null,
    lastName: null,
    roles: [],
  },
  isAuthenticated: false,
  isLoading: false,
  error: null,
};

// Create the auth slice
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    // Login request action
    loginRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Login success action
    loginSuccess: (state, action: PayloadAction<{
      token: string;
      refreshToken: string;
      user: {
        id: number;
        email: string;
        firstName: string;
        lastName: string;
        roles: string[];
      };
    }>) => {
      state.isLoading = false;
      state.isAuthenticated = true;
      state.token = action.payload.token;
      state.refreshToken = action.payload.refreshToken;
      state.user = action.payload.user;
      state.error = null;
    },
    // Login failure action
    loginFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.token = null;
      state.refreshToken = null;
      state.user = {
        id: null,
        email: null,
        firstName: null,
        lastName: null,
        roles: [],
      };
      state.error = action.payload;
    },
    // Logout action
    logout: (state) => {
      state.isAuthenticated = false;
      state.token = null;
      state.refreshToken = null;
      state.user = {
        id: null,
        email: null,
        firstName: null,
        lastName: null,
        roles: [],
      };
      state.error = null;
    },
    // Token refresh request action
    refreshTokenRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Token refresh success action
    refreshTokenSuccess: (state, action: PayloadAction<{ token: string }>) => {
      state.isLoading = false;
      state.token = action.payload.token;
      state.error = null;
    },
    // Token refresh failure action
    refreshTokenFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.isAuthenticated = false;
      state.token = null;
      state.refreshToken = null;
      state.user = {
        id: null,
        email: null,
        firstName: null,
        lastName: null,
        roles: [],
      };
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
  loginRequest,
  loginSuccess,
  loginFailure,
  logout,
  refreshTokenRequest,
  refreshTokenSuccess,
  refreshTokenFailure,
  clearError,
} = authSlice.actions;

// Export selectors
export const selectAuth = (state: RootState) => state.auth;
export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated;
export const selectUser = (state: RootState) => state.auth.user;
export const selectToken = (state: RootState) => state.auth.token;
export const selectRefreshToken = (state: RootState) => state.auth.refreshToken;
export const selectAuthError = (state: RootState) => state.auth.error;
export const selectIsLoading = (state: RootState) => state.auth.isLoading;
export const selectUserRoles = (state: RootState) => state.auth.user.roles;

// Export reducer
export default authSlice.reducer;
