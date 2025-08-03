import { apiSlice } from './apiSlice';
import { 
  fetchUsersSuccess, 
  fetchUsersFailure,
  createUserSuccess,
  createUserFailure,
  updateUserSuccess,
  updateUserFailure,
  updateUserRolesSuccess,
  updateUserRolesFailure,
  deleteUserSuccess,
  deleteUserFailure
} from '../slices/userSlice';
import { RoleName } from '../slices/userSlice';

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all users endpoint
    getUsers: builder.query({
      query: ({ page = 1, limit = 10, search, isActive }) => {
        let queryParams = `?page=${page}&limit=${limit}`;
        if (search) queryParams += `&search=${search}`;
        if (isActive !== undefined) queryParams += `&isActive=${isActive}`;
        return `/users${queryParams}`;
      },
      providesTags: ['User'],
      async onQueryStarted({ page, limit }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(fetchUsersSuccess({ users: data.data.users, total: data.data.total }));
        } catch (error) {
          dispatch(fetchUsersFailure(error.error?.message || 'Failed to fetch users'));
        }
      },
    }),
    
    // Get user by ID endpoint
    getUserById: builder.query({
      query: (id) => `/users/${id}`,
      providesTags: (result, error, id) => [{ type: 'User', id }],
    }),
    
    // Create user endpoint
    createUser: builder.mutation({
      query: (userData) => ({
        url: '/users',
        method: 'POST',
        body: userData,
      }),
      invalidatesTags: ['User'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(createUserSuccess(data.data));
        } catch (error) {
          dispatch(createUserFailure(error.error?.message || 'Failed to create user'));
        }
      },
    }),
    
    // Update user endpoint
    updateUser: builder.mutation({
      query: ({ id, ...userData }) => ({
        url: `/users/${id}`,
        method: 'PUT',
        body: userData,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }],
      async onQueryStarted({ id }, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(updateUserSuccess(data.data));
        } catch (error) {
          dispatch(updateUserFailure(error.error?.message || 'Failed to update user'));
        }
      },
    }),
    
    // Update user roles endpoint
    updateUserRoles: builder.mutation({
      query: ({ id, roles }) => ({
        url: `/users/${id}/roles`,
        method: 'PUT',
        body: { roles },
      }),
      invalidatesTags: (result, error, { id }) => [{ type: 'User', id }],
      async onQueryStarted({ id, roles }, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(updateUserRolesSuccess({ id, roles }));
        } catch (error) {
          dispatch(updateUserRolesFailure(error.error?.message || 'Failed to update user roles'));
        }
      },
    }),
    
    // Delete user endpoint
    deleteUser: builder.mutation({
      query: (id) => ({
        url: `/users/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['User'],
      async onQueryStarted(id, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          dispatch(deleteUserSuccess(id));
        } catch (error) {
          dispatch(deleteUserFailure(error.error?.message || 'Failed to delete user'));
        }
      },
    }),
  }),
});

export const {
  useGetUsersQuery,
  useGetUserByIdQuery,
  useCreateUserMutation,
  useUpdateUserMutation,
  useUpdateUserRolesMutation,
  useDeleteUserMutation,
} = userApi;
