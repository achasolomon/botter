import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { RootState } from '../store';

// Define log level enum
export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG'
}

// Define audit log types
interface AuditLog {
  id: number;
  level: LogLevel;
  source: string;
  message: string;
  userId?: number;
  metadata?: any;
  createdAt: string;
  user?: {
    id: number;
    email: string;
    firstName: string;
    lastName: string;
  };
}

// Define the audit log state type
interface AuditLogState {
  logs: AuditLog[];
  isLoading: boolean;
  error: string | null;
  pagination: {
    total: number;
    page: number;
    limit: number;
  };
  filters: {
    level?: LogLevel;
    source?: string;
    userId?: number;
    startDate?: string;
    endDate?: string;
    search?: string;
  };
}

// Initial state
const initialState: AuditLogState = {
  logs: [],
  isLoading: false,
  error: null,
  pagination: {
    total: 0,
    page: 1,
    limit: 50,
  },
  filters: {},
};

// Create the audit log slice
const auditLogSlice = createSlice({
  name: 'auditLog',
  initialState,
  reducers: {
    // Fetch logs request action
    fetchLogsRequest: (state, action: PayloadAction<{
      page: number;
      limit: number;
      filters?: {
        level?: LogLevel;
        source?: string;
        userId?: number;
        startDate?: string;
        endDate?: string;
        search?: string;
      };
    }>) => {
      state.isLoading = true;
      state.error = null;
      state.pagination.page = action.payload.page;
      state.pagination.limit = action.payload.limit;
      if (action.payload.filters) {
        state.filters = action.payload.filters;
      }
    },
    // Fetch logs success action
    fetchLogsSuccess: (state, action: PayloadAction<{ logs: AuditLog[]; total: number }>) => {
      state.isLoading = false;
      state.logs = action.payload.logs;
      state.pagination.total = action.payload.total;
      state.error = null;
    },
    // Fetch logs failure action
    fetchLogsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },
    // Set filters action
    setFilters: (state, action: PayloadAction<{
      level?: LogLevel;
      source?: string;
      userId?: number;
      startDate?: string;
      endDate?: string;
      search?: string;
    }>) => {
      state.filters = action.payload;
      state.pagination.page = 1; // Reset to first page when filters change
    },
    // Clear filters action
    clearFilters: (state) => {
      state.filters = {};
      state.pagination.page = 1; // Reset to first page when filters are cleared
    },
    // Clear error action
    clearError: (state) => {
      state.error = null;
    },
  },
});

// Export actions
export const {
  fetchLogsRequest,
  fetchLogsSuccess,
  fetchLogsFailure,
  setFilters,
  clearFilters,
  clearError,
} = auditLogSlice.actions;

// Export selectors
export const selectLogs = (state: RootState) => state.auditLog.logs;
export const selectAuditLogIsLoading = (state: RootState) => state.auditLog.isLoading;
export const selectAuditLogError = (state: RootState) => state.auditLog.error;
export const selectAuditLogPagination = (state: RootState) => state.auditLog.pagination;
export const selectAuditLogFilters = (state: RootState) => state.auditLog.filters;

// Export reducer
export default auditLogSlice.reducer;
