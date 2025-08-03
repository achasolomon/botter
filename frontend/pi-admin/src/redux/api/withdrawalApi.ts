import { apiSlice } from './apiSlice';
import { 
  fetchWithdrawalsSuccess, 
  fetchWithdrawalsFailure,
  scheduleWithdrawalSuccess,
  scheduleWithdrawalFailure,
  triggerWithdrawalSuccess,
  triggerWithdrawalFailure,
  cancelWithdrawalSuccess,
  cancelWithdrawalFailure,
  updateWithdrawalStatus
} from '../slices/withdrawalSlice';
import { WithdrawalStatus } from '../slices/withdrawalSlice';

export const withdrawalApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all withdrawals endpoint
    getWithdrawals: builder.query({
      query: ({ status, userId, page = 1, limit = 10 }) => {
        let queryParams = `?page=${page}&limit=${limit}`;
        if (status) queryParams += `&status=${status}`;
        if (userId) queryParams += `&userId=${userId}`;
        return `/withdrawals${queryParams}`;
      },
      providesTags: ['Withdrawal'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(fetchWithdrawalsSuccess(data.data.withdrawals));
        } catch (error) {
          dispatch(fetchWithdrawalsFailure(error.error?.message || 'Failed to fetch withdrawals'));
        }
      },
    }),
    
    // Get withdrawals by wallet ID endpoint
    getWithdrawalsByWalletId: builder.query({
      query: ({ walletId, page = 1, limit = 10 }) => `/wallets/${walletId}/withdrawals?page=${page}&limit=${limit}`,
      providesTags: (result, error, { walletId }) => [{ type: 'Withdrawal', id: `wallet-${walletId}` }],
    }),
    
    // Get withdrawal by ID endpoint
    getWithdrawalById: builder.query({
      query: (id) => `/withdrawals/${id}`,
      providesTags: (result, error, id) => [{ type: 'Withdrawal', id }],
    }),
    
    // Schedule withdrawal endpoint
    scheduleWithdrawal: builder.mutation({
      query: (withdrawalData) => ({
        url: '/withdrawals/schedule',
        method: 'POST',
        body: withdrawalData,
      }),
      invalidatesTags: ['Withdrawal'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(scheduleWithdrawalSuccess(data.data));
        } catch (error) {
          dispatch(scheduleWithdrawalFailure(error.error?.message || 'Failed to schedule withdrawal'));
        }
      },
    }),
    
    // Trigger immediate withdrawal endpoint
    triggerWithdrawal: builder.mutation({
      query: ({ walletId, recipientAddressId, amount }) => ({
        url: '/withdrawals/trigger',
        method: 'POST',
        body: { walletId, recipientAddressId, amount },
      }),
      invalidatesTags: ['Withdrawal'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(triggerWithdrawalSuccess(data.data));
        } catch (error) {
          dispatch(triggerWithdrawalFailure(error.error?.message || 'Failed to trigger withdrawal'));
        }
      },
    }),
    
    // Start withdrawal process endpoint
    startWithdrawalProcess: builder.mutation({
      query: (id) => ({
        url: `/withdrawals/${id}/start`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Withdrawal', id }],
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(updateWithdrawalStatus({ 
            id, 
            status: WithdrawalStatus.IN_PROGRESS,
            message: 'Withdrawal process started'
          }));
        } catch (error) {
          dispatch(updateWithdrawalStatus({ 
            id, 
            status: WithdrawalStatus.FAILED,
            message: error.error?.message || 'Failed to start withdrawal process'
          }));
        }
      },
    }),
    
    // Cancel withdrawal endpoint
    cancelWithdrawal: builder.mutation({
      query: (id) => ({
        url: `/withdrawals/${id}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: (result, error, id) => [{ type: 'Withdrawal', id }],
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(cancelWithdrawalSuccess(data.data));
        } catch (error) {
          dispatch(cancelWithdrawalFailure(error.error?.message || 'Failed to cancel withdrawal'));
        }
      },
    }),
  }),
});

export const {
  useGetWithdrawalsQuery,
  useGetWithdrawalsByWalletIdQuery,
  useGetWithdrawalByIdQuery,
  useScheduleWithdrawalMutation,
  useTriggerWithdrawalMutation,
  useStartWithdrawalProcessMutation,
  useCancelWithdrawalMutation,
} = withdrawalApi;
