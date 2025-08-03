import React, { useState } from 'react';
import { useGetWithdrawalsQuery, useScheduleWithdrawalMutation, useTriggerWithdrawalMutation } from '../../redux/api/withdrawalApi';
import { useGetWalletsQuery } from '../../redux/api/walletApi';
import { Link } from 'react-router-dom';
import { WithdrawalStatus } from '../../redux/slices/withdrawalSlice';
import DashboardLayout from '../components/layout/DashboardLayout';

const WithdrawalsPage: React.FC = () => {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('');
  
  const { data: withdrawalsData, isLoading: isWithdrawalsLoading, refetch } = useGetWithdrawalsQuery({
    page,
    limit,
    status: statusFilter || undefined
  });
  
  const { data: wallets, isLoading: isWalletsLoading } = useGetWalletsQuery({});
  const [scheduleWithdrawal, { isLoading: isScheduling }] = useScheduleWithdrawalMutation();
  const [triggerWithdrawal, { isLoading: isTriggering }] = useTriggerWithdrawalMutation();
  
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isTriggerModalOpen, setIsTriggerModalOpen] = useState(false);
  const [selectedWalletId, setSelectedWalletId] = useState<number | ''>('');
  const [selectedAddressId, setSelectedAddressId] = useState<number | ''>('');
  const [amount, setAmount] = useState('');
  const [scheduledTime, setScheduledTime] = useState('');
  const [error, setError] = useState<string | null>(null);

  const withdrawals = withdrawalsData?.withdrawals || [];
  const totalWithdrawals = withdrawalsData?.total || 0;
  const totalPages = Math.ceil(totalWithdrawals / limit);

  const handleScheduleWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWalletId || !selectedAddressId || !amount || !scheduledTime) {
      setError('All fields are required');
      return;
    }

    try {
      await scheduleWithdrawal({
        walletId: Number(selectedWalletId),
        recipientAddressId: Number(selectedAddressId),
        amount: Number(amount),
        scheduledTime: new Date(scheduledTime).toISOString()
      }).unwrap();
      
      setIsScheduleModalOpen(false);
      resetForm();
      refetch();
    } catch (err: any) {
      setError(err.data?.message || 'Failed to schedule withdrawal');
    }
  };

  const handleTriggerWithdrawal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWalletId || !selectedAddressId || !amount) {
      setError('All fields are required');
      return;
    }

    try {
      await triggerWithdrawal({
        walletId: Number(selectedWalletId),
        recipientAddressId: Number(selectedAddressId),
        amount: Number(amount)
      }).unwrap();
      
      setIsTriggerModalOpen(false);
      resetForm();
      refetch();
    } catch (err: any) {
      setError(err.data?.message || 'Failed to trigger withdrawal');
    }
  };

  const resetForm = () => {
    setSelectedWalletId('');
    setSelectedAddressId('');
    setAmount('');
    setScheduledTime('');
    setError(null);
  };

  // Get recipient addresses for selected wallet
  const selectedWallet = wallets?.find(w => w.id === Number(selectedWalletId));
  const recipientAddresses = selectedWallet?.recipientAddresses || [];

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  // Get status badge color
  const getStatusBadgeColor = (status: WithdrawalStatus) => {
    switch (status) {
      case WithdrawalStatus.COMPLETED:
        return 'bg-green-100 text-green-800';
      case WithdrawalStatus.PENDING:
        return 'bg-blue-100 text-blue-800';
      case WithdrawalStatus.SCHEDULED:
        return 'bg-purple-100 text-purple-800';
      case WithdrawalStatus.IN_PROGRESS:
        return 'bg-yellow-100 text-yellow-800';
      case WithdrawalStatus.FAILED:
        return 'bg-red-100 text-red-800';
      case WithdrawalStatus.CANCELLED:
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <DashboardLayout>
      <div className="px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Withdrawals</h1>
          <div className="flex space-x-2">
            <button
              onClick={() => setIsScheduleModalOpen(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
            >
              Schedule Withdrawal
            </button>
            <button
              onClick={() => setIsTriggerModalOpen(true)}
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded"
            >
              Trigger Now
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-4 mb-6">
          <div className="flex flex-wrap items-center gap-4">
            <div>
              <label htmlFor="statusFilter" className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                id="statusFilter"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">All Statuses</option>
                <option value={WithdrawalStatus.PENDING}>Pending</option>
                <option value={WithdrawalStatus.SCHEDULED}>Scheduled</option>
                <option value={WithdrawalStatus.IN_PROGRESS}>In Progress</option>
                <option value={WithdrawalStatus.COMPLETED}>Completed</option>
                <option value={WithdrawalStatus.FAILED}>Failed</option>
                <option value={WithdrawalStatus.CANCELLED}>Cancelled</option>
              </select>
            </div>
            
            <div>
              <label htmlFor="limitFilter" className="block text-sm font-medium text-gray-700 mb-1">
                Items per page
              </label>
              <select
                id="limitFilter"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1); // Reset to first page when changing limit
                }}
                className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
            </div>
            
            <button
              onClick={() => refetch()}
              className="bg-gray-100 hover:bg-gray-200 text-gray-800 px-4 py-2 rounded mt-5"
            >
              Apply Filters
            </button>
          </div>
        </div>

        {/* Withdrawals Table */}
        {isWithdrawalsLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-10 bg-gray-200 rounded mb-4"></div>
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded mb-2"></div>
            ))}
          </div>
        ) : withdrawals.length > 0 ? (
          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Wallet
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Amount
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Recipient
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Scheduled
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {withdrawals.map((withdrawal) => (
                    <tr key={withdrawal.id}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        #{withdrawal.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {withdrawal.wallet?.name || `Wallet #${withdrawal.walletId}`}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{withdrawal.amount} Pi</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {withdrawal.recipientAddress?.label || 'Unknown'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(withdrawal.status)}`}>
                          {withdrawal.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {formatDate(withdrawal.scheduledTime)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <Link to={`/withdrawals/${withdrawal.id}`} className="text-blue-600 hover:text-blue-900 mr-3">
                          View
                        </Link>
                        {(withdrawal.status === WithdrawalStatus.SCHEDULED || withdrawal.status === WithdrawalStatus.PENDING) && (
                          <button className="text-red-600 hover:text-red-900">
                            Cancel
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                <div className="flex-1 flex justify-between sm:hidden">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                      page === 1 ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${
                      page === totalPages ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    Next
                  </button>
                </div>
                <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm text-gray-700">
                      Showing <span className="font-medium">{Math.min((page - 1) * limit + 1, totalWithdrawals)}</span> to{' '}
                      <span className="font-medium">{Math.min(page * limit, totalWithdrawals)}</span> of{' '}
                      <span className="font-medium">{totalWithdrawals}</span> results
                    </p>
                  </div>
                  <div>
                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                      <button
                        onClick={() => setPage(Math.max(1, page - 1))}
                        disabled={page === 1}
                        className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${
                          page === 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        <span className="sr-only">Previous</span>
                        &larr;
                      </button>
                      
                      {/* Page numbers */}
                      {[...Array(totalPages)].map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setPage(i + 1)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            page === i + 1
                              ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                              : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                      
                      <button
                        onClick={() => setPage(Math.min(totalPages, page + 1))}
                        disabled={page === totalPages}
                        className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${
                          page === totalPages ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        <span className="sr-only">Next</span>
                        &rarr;
                      </button>
                    </nav>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No withdrawals found</h3>
            <p className="text-gray-500 mb-6">Schedule your first withdrawal to get started.</p>
            <div className="flex justify-center space-x-4">
              <button
                onClick={() => setIsScheduleModalOpen(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded"
              >
                Schedule Withdrawal
              </button>
              <button
                onClick={() => setIsTriggerModalOpen(true)}
                className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded"
              >
                Trigger Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Schedule Withdrawal Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Schedule Withdrawal</h2>
            
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
                <span className="block sm:inline">{error}</span>
              </div>
            )}
            
            <form onSubmit={handleScheduleWithdrawal}>
              <div className="mb-4">
                <label htmlFor="walletId" className="block text-gray-700 text-sm font-bold mb-2">
                  Wallet
                </label>
                <select
                  id="walletId"
                  value={selectedWalletId}
                  onChange={(e) => {
                    setSelectedWalletId(e.target.value ? Number(e.target.value) : '');
                    setSelectedAddressId(''); // Reset address when wallet changes
                  }}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                >
                  <option value="">Select Wallet</option>
                  {wallets?.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {wallet.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="mb-4">
                <label htmlFor="addressId" className="block text-gray-700 text-sm font-bold mb-2">
                  Recipient Address
                </label>
                <select
                  id="addressId"
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(e.target.value ? Number(e.target.value) : '')}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                  disabled={!selectedWalletId}
                >
                  <option value="">Select Address</option>
                  {recipientAddresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.label} ({address.address.substring(0, 8)}...{address.address.substring(address.address.length - 4)})
                    </option>
                  ))}
                </select>
                {selectedWalletId && recipientAddresses.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">
                    No recipient addresses found for this wallet. Please add an address first.
                  </p>
                )}
              </div>
              
              <div className="mb-4">
                <label htmlFor="amount" className="block text-gray-700 text-sm font-bold mb-2">
                  Amount (Pi)
                </label>
                <input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="mb-6">
                <label htmlFor="scheduledTime" className="block text-gray-700 text-sm font-bold mb-2">
                  Scheduled Time
                </label>
                <input
                  id="scheduledTime"
                  type="datetime-local"
                  value={scheduledTime}
                  onChange={(e) => setScheduledTime(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  The bot will attempt to withdraw at this time. Make sure to schedule at least 30-40 minutes before the actual release time.
                </p>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsScheduleModalOpen(false);
                    resetForm();
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isScheduling}
                  className={`bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded ${
                    isScheduling ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isScheduling ? 'Scheduling...' : 'Schedule Withdrawal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Trigger Withdrawal Modal */}
      {isTriggerModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Trigger Immediate Withdrawal</h2>
            
            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
                <span className="block sm:inline">{error}</span>
              </div>
            )}
            
            <form onSubmit={handleTriggerWithdrawal}>
              <div className="mb-4">
                <label htmlFor="triggerWalletId" className="block text-gray-700 text-sm font-bold mb-2">
                  Wallet
                </label>
                <select
                  id="triggerWalletId"
                  value={selectedWalletId}
                  onChange={(e) => {
                    setSelectedWalletId(e.target.value ? Number(e.target.value) : '');
                    setSelectedAddressId(''); // Reset address when wallet changes
                  }}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                >
                  <option value="">Select Wallet</option>
                  {wallets?.map((wallet) => (
                    <option key={wallet.id} value={wallet.id}>
                      {wallet.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="mb-4">
                <label htmlFor="triggerAddressId" className="block text-gray-700 text-sm font-bold mb-2">
                  Recipient Address
                </label>
                <select
                  id="triggerAddressId"
                  value={selectedAddressId}
                  onChange={(e) => setSelectedAddressId(e.target.value ? Number(e.target.value) : '')}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  required
                  disabled={!selectedWalletId}
                >
                  <option value="">Select Address</option>
                  {recipientAddresses.map((address) => (
                    <option key={address.id} value={address.id}>
                      {address.label} ({address.address.substring(0, 8)}...{address.address.substring(address.address.length - 4)})
                    </option>
                  ))}
                </select>
                {selectedWalletId && recipientAddresses.length === 0 && (
                  <p className="text-xs text-red-500 mt-1">
                    No recipient addresses found for this wallet. Please add an address first.
                  </p>
                )}
              </div>
              
              <div className="mb-6">
                <label htmlFor="triggerAmount" className="block text-gray-700 text-sm font-bold mb-2">
                  Amount (Pi)
                </label>
                <input
                  id="triggerAmount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="0.00"
                  required
                />
              </div>
              
              <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-yellow-700">
                      This will immediately start the withdrawal process. Make sure your Pi wallet is ready for withdrawal.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsTriggerModalOpen(false);
                    resetForm();
                  }}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isTriggering}
                  className={`bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded ${
                    isTriggering ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isTriggering ? 'Processing...' : 'Trigger Now'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default WithdrawalsPage;
