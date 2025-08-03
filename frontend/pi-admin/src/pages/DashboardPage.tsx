import React, { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { selectUser } from '../../redux/slices/authSlice';
import { useGetWalletsQuery } from '../../redux/api/walletApi';
import { useGetWithdrawalsQuery } from '../../redux/api/withdrawalApi';
import { WithdrawalStatus } from '../../redux/slices/withdrawalSlice';

// Dashboard components
import DashboardLayout from '../components/layout/DashboardLayout';
import DashboardCard from '../components/dashboard/DashboardCard';
import StatusCard from '../components/dashboard/StatusCard';
import RecentWithdrawalsTable from '../components/dashboard/RecentWithdrawalsTable';
import WalletsList from '../components/dashboard/WalletsList';
import SystemStatusChart from '../components/dashboard/SystemStatusChart';

const DashboardPage: React.FC = () => {
  const user = useSelector(selectUser);
  const { data: wallets, isLoading: walletsLoading } = useGetWalletsQuery({});
  const { data: withdrawals, isLoading: withdrawalsLoading } = useGetWithdrawalsQuery({
    limit: 5,
    page: 1
  });

  // Calculate dashboard metrics
  const totalWallets = wallets?.length || 0;
  const pendingWithdrawals = withdrawals?.filter(w => 
    w.status === WithdrawalStatus.PENDING || 
    w.status === WithdrawalStatus.SCHEDULED
  ).length || 0;
  const completedWithdrawals = withdrawals?.filter(w => 
    w.status === WithdrawalStatus.COMPLETED
  ).length || 0;
  const failedWithdrawals = withdrawals?.filter(w => 
    w.status === WithdrawalStatus.FAILED
  ).length || 0;

  return (
    <DashboardLayout>
      <div className="px-4 py-6">
        <h1 className="text-2xl font-semibold text-gray-800 mb-6">
          Welcome, {user.firstName}!
        </h1>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatusCard 
            title="Total Wallets" 
            value={totalWallets} 
            icon="wallet" 
            color="blue"
            loading={walletsLoading}
          />
          <StatusCard 
            title="Pending Withdrawals" 
            value={pendingWithdrawals} 
            icon="clock" 
            color="yellow"
            loading={withdrawalsLoading}
          />
          <StatusCard 
            title="Completed Withdrawals" 
            value={completedWithdrawals} 
            icon="check-circle" 
            color="green"
            loading={withdrawalsLoading}
          />
          <StatusCard 
            title="Failed Withdrawals" 
            value={failedWithdrawals} 
            icon="x-circle" 
            color="red"
            loading={withdrawalsLoading}
          />
        </div>

        {/* Main Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* System Status */}
          <DashboardCard title="System Status" className="lg:col-span-2">
            <SystemStatusChart />
          </DashboardCard>

          {/* Quick Actions */}
          <DashboardCard title="Quick Actions">
            <div className="space-y-3">
              <Link 
                to="/wallets/new" 
                className="block w-full py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded text-center"
              >
                Add New Wallet
              </Link>
              <Link 
                to="/withdrawals/new" 
                className="block w-full py-2 px-4 bg-green-500 hover:bg-green-600 text-white font-medium rounded text-center"
              >
                Schedule Withdrawal
              </Link>
              <Link 
                to="/withdrawals" 
                className="block w-full py-2 px-4 bg-yellow-500 hover:bg-yellow-600 text-white font-medium rounded text-center"
              >
                View Withdrawals
              </Link>
            </div>
          </DashboardCard>

          {/* Recent Withdrawals */}
          <DashboardCard title="Recent Withdrawals" className="lg:col-span-2">
            <RecentWithdrawalsTable 
              withdrawals={withdrawals?.slice(0, 5) || []} 
              isLoading={withdrawalsLoading} 
            />
            <div className="mt-4 text-right">
              <Link 
                to="/withdrawals" 
                className="text-blue-500 hover:text-blue-700 font-medium"
              >
                View All Withdrawals →
              </Link>
            </div>
          </DashboardCard>

          {/* Your Wallets */}
          <DashboardCard title="Your Wallets">
            <WalletsList 
              wallets={wallets?.slice(0, 3) || []} 
              isLoading={walletsLoading} 
            />
            <div className="mt-4 text-right">
              <Link 
                to="/wallets" 
                className="text-blue-500 hover:text-blue-700 font-medium"
              >
                View All Wallets →
              </Link>
            </div>
          </DashboardCard>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
