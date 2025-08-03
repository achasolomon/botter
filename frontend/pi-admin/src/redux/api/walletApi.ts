import { apiSlice } from './apiSlice';
import { 
  fetchWalletsSuccess, 
  fetchWalletsFailure,
  createWalletSuccess,
  createWalletFailure,
  updateWalletSuccess,
  updateWalletFailure,
  deleteWalletSuccess,
  deleteWalletFailure,
  addRecipientAddressSuccess,
  addRecipientAddressFailure
} from '../slices/walletSlice';

export const walletApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all wallets endpoint
    getWallets: builder.query({
      query: () => '/wallets',
      providesTags: ['Wallet'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(fetchWalletsSuccess(data.data));
        } catch (error) {
          dispatch(fetchWalletsFailure(error.error?.message || 'Failed to fetch wallets'));
        }
      },
    }),
    
    // Get wallet by ID endpoint
    getWalletById: builder.query({
      query: (id) => `/wallets/${id}`,
      providesTags: (result, error, id) => [{ type: 'Wallet', id }],
    }),
    
    // Create wallet endpoint
    createWallet: builder.mutation({
      query: (walletData) => ({
        url: '/wallets',
        method: 'POST',
        body: walletData,
      }),
      invalidatesTags: ['Wallet'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(createWalletSuccess(data.data));
        } catch (error) {
          dispatch(createWalletFailure(error.error?.message || 'Failed to create wallet'));
        }
      },
    }),
    
    // Update wallet endpoint
    updateWallet: builder.mutation({
      query: ({ id, ...walletData }) => ({
        url: `/wallets/${id}`,
        method: 'PUT',
        body: walletData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'Wallet', id }],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(updateWalletSuccess(data.data));
        } catch (error) {
          dispatch(updateWalletFailure(error.error?.message || 'Failed to update wallet'));
        }
      },
    }),
    
    // Delete wallet endpoint
    deleteWallet: builder.mutation({
      query: (id) => ({
        url: `/wallets/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Wallet'],
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(deleteWalletSuccess(id));
        } catch (error) {
          dispatch(deleteWalletFailure(error.error?.message || 'Failed to delete wallet'));
        }
      },
    }),
    
    // Add recipient address endpoint
    addRecipientAddress: builder.mutation({
      query: ({ walletId, ...addressData }) => ({
        url: `/wallets/${walletId}/addresses`,
        method: 'POST',
        body: addressData,
      }),
      invalidatesTags: (result, error, { walletId }) => [{ type: 'Wallet', id: walletId }],
      async onQueryStarted({ walletId }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(addRecipientAddressSuccess({ walletId, address: data.data }));
        } catch (error) {
          dispatch(addRecipientAddressFailure(error.error?.message || 'Failed to add recipient address'));
        }
      },
    }),
  }),
});

export const {
  useGetWalletsQuery,
  useGetWalletByIdQuery,
  useCreateWalletMutation,
  useUpdateWalletMutation,
  useDeleteWalletMutation,
  useAddRecipientAddressMutation,
} = walletApi;
