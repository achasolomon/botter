import React from 'react';
import { WithdrawalStatus } from '../../redux/slices/withdrawalSlice';
import { Link } from 'react-router-dom';

interface Withdrawal {
  id: number;
  walletId: number;
  amount: number;
  status: WithdrawalStatus;
  scheduledTime?: string;
  startTime?: string;
  endTime?: string;
  wallet?: {
    id: number;
    name: string;
  };
  recipientAddress?: {
    id: number;
    address: string;
    label: string;
  };
}

interface RecentWithdrawalsTableProps {
  withdrawals: Withdrawal[];
  isLoading: boolean;
}

const RecentWithdrawalsTable: React.FC<RecentWithdrawalsTableProps> = ({ withdrawals, isLoading }) => {
  // Function to get status badge color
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

  // Format date
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString();
  };

  // Format address for display (truncate)
  const formatAddress = (address?: string) => {
    if (!address) return 'N/A';
    return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
  };

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-10 bg-gray-200 rounded mb-4"></div>
        <div className="h-16 bg-gray-200 rounded mb-2"></div>
        <div className="h-16 bg-gray-200 rounded mb-2"></div>
        <div className="h-16 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (withdrawals.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No withdrawals found. Schedule your first withdrawal to see it here.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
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
                  {formatAddress(withdrawal.recipientAddress?.address)}
                </div>
                <div className="text-xs text-gray-500">
                  {withdrawal.recipientAddress?.label}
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
                  <Link to={`/withdrawals/${withdrawal.id}/cancel`} className="text-red-600 hover:text-red-900">
                    Cancel
                  </Link>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentWithdrawalsTable;
