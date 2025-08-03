import React, { useState, useEffect } from 'react';
import { getWithdrawalHistory, getWithdrawalDetails } from '../lib/api';

interface HistoryTableProps {
  selectedAttemptId?: number;
  onSelectAttempt?: (attemptId: number) => void;
}

interface WithdrawalAttempt {
  attempt_id: number;
  start_time: string;
  end_time: string | null;
  status: string;
  recipient_address: string;
  withdrawal_amount: number;
  result_message: string | null;
}

const HistoryTable: React.FC<HistoryTableProps> = ({ selectedAttemptId, onSelectAttempt }) => {
  const [history, setHistory] = useState<WithdrawalAttempt[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>('');

  const fetchHistory = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: { page: number; limit: number; status?: string } = {
        page,
        limit: 10
      };
      
      if (statusFilter) {
        params.status = statusFilter;
      }
      
      const result = await getWithdrawalHistory(params);
      setHistory(result.history);
      setTotalPages(result.pagination.totalPages);
    } catch (err: any) {
      console.error('Failed to fetch withdrawal history:', err);
      setError(`Failed to fetch withdrawal history: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [page, statusFilter]);

  const handleStatusFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setStatusFilter(e.target.value);
    setPage(1); // Reset to first page when filter changes
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'SUCCESS':
        return 'bg-green-100 text-green-800';
      case 'FAILED':
        return 'bg-red-100 text-red-800';
      case 'ERROR':
        return 'bg-red-100 text-red-800';
      case 'RUNNING':
        return 'bg-blue-100 text-blue-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDateTime = (dateTimeStr: string | null) => {
    if (!dateTimeStr) return 'N/A';
    return new Date(dateTimeStr).toLocaleString();
  };

  const formatAmount = (amount: number) => {
    return amount.toFixed(8);
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Withdrawal History</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <div className="mb-4 flex justify-between items-center">
        <div>
          <label htmlFor="statusFilter" className="mr-2 text-gray-700">Filter by status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={handleStatusFilterChange}
            className="border rounded py-1 px-2"
          >
            <option value="">All</option>
            <option value="PENDING">Pending</option>
            <option value="RUNNING">Running</option>
            <option value="SUCCESS">Success</option>
            <option value="FAILED">Failed</option>
            <option value="ERROR">Error</option>
          </select>
        </div>
        
        <button
          onClick={fetchHistory}
          className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-1 px-3 rounded"
        >
          Refresh
        </button>
      </div>
      
      <div className="overflow-x-auto">
        <table className="min-w-full bg-white">
          <thead>
            <tr>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                ID
              </th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Start Time
              </th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                End Time
              </th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Status
              </th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Amount
              </th>
              <th className="py-2 px-4 border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-4 px-4 border-b border-gray-200 text-center">
                  Loading...
                </td>
              </tr>
            ) : history.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-4 px-4 border-b border-gray-200 text-center">
                  No withdrawal history found.
                </td>
              </tr>
            ) : (
              history.map((attempt) => (
                <tr 
                  key={attempt.attempt_id}
                  className={`hover:bg-gray-50 ${selectedAttemptId === attempt.attempt_id ? 'bg-blue-50' : ''}`}
                >
                  <td className="py-2 px-4 border-b border-gray-200">
                    {attempt.attempt_id}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    {formatDateTime(attempt.start_time)}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    {formatDateTime(attempt.end_time)}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    <span className={`px-2 py-1 rounded-full text-xs ${getStatusBadgeClass(attempt.status)}`}>
                      {attempt.status}
                    </span>
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    {attempt.withdrawal_amount ? formatAmount(attempt.withdrawal_amount) : 'N/A'}
                  </td>
                  <td className="py-2 px-4 border-b border-gray-200">
                    <button
                      onClick={() => onSelectAttempt && onSelectAttempt(attempt.attempt_id)}
                      className="text-blue-600 hover:text-blue-800"
                    >
                      View Details
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination */}
      <div className="mt-4 flex justify-between items-center">
        <div>
          <span className="text-sm text-gray-700">
            Page {page} of {totalPages}
          </span>
        </div>
        <div>
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1 || loading}
            className={`mr-2 px-3 py-1 rounded ${
              page === 1 || loading
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            Previous
          </button>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages || loading}
            className={`px-3 py-1 rounded ${
              page === totalPages || loading
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gray-200 hover:bg-gray-300 text-gray-800'
            }`}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default HistoryTable;
