import { apiSlice } from './apiSlice';
import { 
  fetchLogsSuccess, 
  fetchLogsFailure
} from '../slices/auditLogSlice';
import { LogLevel } from '../slices/auditLogSlice';

export const auditLogApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get audit logs endpoint
    getAuditLogs: builder.query({
      query: ({ 
        page = 1, 
        limit = 50,
        level,
        source,
        userId,
        startDate,
        endDate,
        search
      }) => {
        let queryParams = `?page=${page}&limit=${limit}`;
        if (level) queryParams += `&level=${level}`;
        if (source) queryParams += `&source=${source}`;
        if (userId) queryParams += `&userId=${userId}`;
        if (startDate) queryParams += `&startDate=${startDate}`;
        if (endDate) queryParams += `&endDate=${endDate}`;
        if (search) queryParams += `&search=${search}`;
        return `/audit-logs${queryParams}`;
      },
      providesTags: ['AuditLog'],
      async onQueryStarted(_, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(fetchLogsSuccess({ 
            logs: data.data.logs, 
            total: data.data.total 
          }));
        } catch (error) {
          dispatch(fetchLogsFailure(error.error?.message || 'Failed to fetch audit logs'));
        }
      },
    }),
    
    // Get log sources endpoint (for filter dropdown)
    getLogSources: builder.query({
      query: () => '/audit-logs/sources',
    }),
    
    // Export logs endpoint
    exportLogs: builder.mutation({
      query: ({ 
        format = 'csv',
        level,
        source,
        userId,
        startDate,
        endDate,
        search
      }) => {
        let queryParams = `?format=${format}`;
        if (level) queryParams += `&level=${level}`;
        if (source) queryParams += `&source=${source}`;
        if (userId) queryParams += `&userId=${userId}`;
        if (startDate) queryParams += `&startDate=${startDate}`;
        if (endDate) queryParams += `&endDate=${endDate}`;
        if (search) queryParams += `&search=${search}`;
        return {
          url: `/audit-logs/export${queryParams}`,
          method: 'GET',
          responseHandler: (response) => response.blob(),
        };
      },
    }),
  }),
});

export const {
  useGetAuditLogsQuery,
  useGetLogSourcesQuery,
  useExportLogsMutation,
} = auditLogApi;
