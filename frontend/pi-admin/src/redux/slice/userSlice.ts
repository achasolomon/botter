import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Define user types
export enum RoleName {
  ADMIN = 'ADMIN',
  MANAGER = 'MANAGER',
  OPERATOR = 'OPERATOR'
}

interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: RoleName[];
  isActive: boolean;
  lastLogin?: string;
  createdAt: string;
  updatedAt: string;
}

// Define the user state type
interface UserState {
  users: User[];
  currentUser: User | null;
  isLoading: boolean;
  error: string | null;
  pagination: {
    total: number;
    page: number;
    limit: number;
  };
}

// Initial state
const initialState: UserState = {
  users: [],
  currentUser: null,
  isLoading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
  },
};

// Create the user slice
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    // Fetch users request action
    fetchUsersRequest: (state, action: PayloadAction<{ page: number; limit: number }>) => {
      state.isLoading = true;
      state.error = null;
      state.pagination.page = action.payload.page;
      state.pagination.limit = action.payload.limit;
    },
    // Fetch users success action
    fetchUsersSuccess: (state, action: PayloadAction<{ users: User[]; total: number }>) => {
      state.isLoading = false;
      state.users = action.payload.users;
      state.pagination.total = action.payload.total;
      state.error = null;
    },
    // Fetch users failure action
    fetchUsersFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Set current user action
    setCurrentUser: (state, action: PayloadAction<User>) => {
      state.currentUser = action.payload;
    },
    // Clear current user action
    clearCurrentUser: (state) => {
      state.currentUser = null;
    },
    // Create user request action
    createUserRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Create user success action
    createUserSuccess: (state, action: PayloadAction<User>) => {
      state.isLoading = false;
      state.users.push(action.payload);
      state.pagination.total += 1;
      state.currentUser = action.payload;
      state.error = null;
    },
    // Create user failure action
    createUserFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Update user request action
    updateUserRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Update user success action
    updateUserSuccess: (state, action: PayloadAction<User>) => {
      state.isLoading = false;
      const index = state.users.findIndex(user => user.id === action.payload.id);
      if (index !== -1) {
        state.users[index] = action.payload;
      }
      if (state.currentUser && state.currentUser.id === action.payload.id) {
        state.currentUser = action.payload;
      }
      state.error = null;
    },
    // Update user failure action
    updateUserFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Update user roles request action
    updateUserRolesRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Update user roles success action
    updateUserRolesSuccess: (state, action: PayloadAction<{ id: number; roles: RoleName[] }>) => {
      state.isLoading = false;
      const { id, roles } = action.payload;
      const index = state.users.findIndex(user => user.id === id);
      if (index !== -1) {
        state.users[index].roles = roles;
      }
      if (state.currentUser && state.currentUser.id === id) {
        state.currentUser.roles = roles;
      }
      state.error = null;
    },
    // Update user roles failure action
    updateUserRolesFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Delete user request action
    deleteUserRequest: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    // Delete user success action
    deleteUserSuccess: (state, action: PayloadAction<number>) => {
      state.isLoading = false;
      state.users = state.users.filter(user => user.id !== action.payload);
      state.pagination.total -= 1;
      if (state.currentUser && state.currentUser.id === action.payload) {
        state.currentUser = null;
      }
      state.error = null;
    },
    // Delete user failure action
    deleteUserFailure: (state, action: PayloadAction<string>) => {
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
  fetchUsersRequest,
  fetchUsersSuccess,
  fetchUsersFailure,
  setCurrentUser,
  clearCurrentUser,
  createUserRequest,
  createUserSuccess,
  createUserFailure,
  updateUserRequest,
  updateUserSuccess,
  updateUserFailure,
  updateUserRolesRequest,
  updateUserRolesSuccess,
  updateUserRolesFailure,
  deleteUserRequest,
  deleteUserSuccess,
  deleteUserFailure,
  clearError,
} = userSlice.actions;

// Export selectors
export const selectUsers = (state: RootState) => state.user.users;
export const selectCurrentUser = (state: RootState) => state.user.currentUser;
export const selectUserIsLoading = (state: RootState) => state.user.isLoading;
export const selectUserError = (state: RootState) => state.user.error;
export const selectUserPagination = (state: RootState) => state.user.pagination;

// Export reducer
export default userSlice.reducer;
