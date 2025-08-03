import React, { useState } from 'react';
import { useGetWalletsQuery, useCreateWalletMutation } from '../../redux/api/walletApi';
import { Link } from 'react-router-dom';
import DashboardLayout from '../components/layout/DashboardLayout';

const WalletsPage: React.FC = () => {
  const { data: wallets, isLoading, refetch } = useGetWalletsQuery({});
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [walletName, setWalletName] = useState('');
  const [passphrase, setPassphrase] = useState('');
  const [createWallet, { isLoading: isCreating, error: createError }] = useCreateWalletMutation();

  const handleCreateWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createWallet({ name: walletName, passphrase }).unwrap();
      setIsCreateModalOpen(false);
      setWalletName('');
      setPassphrase('');
      refetch();
    } catch (err) {
      console.error('Failed to create wallet:', err);
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <DashboardLayout>
      <div className="px-4 py-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-semibold text-gray-800">Wallets</h1>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Add New Wallet
          </button>
        </div>

        {isLoading ? (
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        ) : wallets && wallets.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {wallets.map((wallet) => (
              <Link
                key={wallet.id}
                to={`/wallets/${wallet.id}`}
                className="block bg-white rounded-lg shadow hover:shadow-md transition-shadow p-6"
              >
                <h2 className="text-xl font-semibold text-gray-800 mb-2">{wallet.name}</h2>
                <div className="text-sm text-gray-500 mb-4">Created on {formatDate(wallet.createdAt)}</div>
                <div className="flex justify-between items-center">
                  <span className="text-blue-500">
                    {wallet.recipientAddresses.length} recipient{wallet.recipientAddresses.length !== 1 ? 's' : ''}
                  </span>
                  <span className="text-blue-500">View Details →</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No wallets found</h3>
            <p className="text-gray-500 mb-6">Add your first wallet to start managing Pi withdrawals.</p>
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded"
            >
              Add Your First Wallet
            </button>
          </div>
        )}
      </div>

      {/* Create Wallet Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Add New Wallet</h2>
            
            {createError && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
                <span className="block sm:inline">
                  {typeof createError === 'object' && 'message' in createError 
                    ? (createError as any).message 
                    : 'Failed to create wallet'}
                </span>
              </div>
            )}
            
            <form onSubmit={handleCreateWallet}>
              <div className="mb-4">
                <label htmlFor="walletName" className="block text-gray-700 text-sm font-bold mb-2">
                  Wallet Name
                </label>
                <input
                  id="walletName"
                  type="text"
                  value={walletName}
                  onChange={(e) => setWalletName(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="My Pi Wallet"
                  required
                />
              </div>
              
              <div className="mb-6">
                <label htmlFor="passphrase" className="block text-gray-700 text-sm font-bold mb-2">
                  Wallet Passphrase
                </label>
                <input
                  id="passphrase"
                  type="password"
                  value={passphrase}
                  onChange={(e) => setPassphrase(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="Enter your Pi wallet passphrase"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Your passphrase will be securely encrypted and stored.
                </p>
              </div>
              
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isCreating}
                  className={`bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded ${
                    isCreating ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isCreating ? 'Creating...' : 'Create Wallet'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default WalletsPage;
