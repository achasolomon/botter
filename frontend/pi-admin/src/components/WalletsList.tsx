import React from 'react';
import { Link } from 'react-router-dom';

interface Wallet {
  id: number;
  name: string;
  recipientAddresses: {
    id: number;
    address: string;
    label: string;
    isDefault: boolean;
  }[];
}

interface WalletsListProps {
  wallets: Wallet[];
  isLoading: boolean;
}

const WalletsList: React.FC<WalletsListProps> = ({ wallets, isLoading }) => {
  if (isLoading) {
    return (
      <div className="animate-pulse space-y-3">
        <div className="h-16 bg-gray-200 rounded"></div>
        <div className="h-16 bg-gray-200 rounded"></div>
        <div className="h-16 bg-gray-200 rounded"></div>
      </div>
    );
  }

  if (wallets.length === 0) {
    return (
      <div className="text-center py-6 text-gray-500">
        <p className="mb-4">No wallets found.</p>
        <Link 
          to="/wallets/new" 
          className="inline-block py-2 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded"
        >
          Add Your First Wallet
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {wallets.map((wallet) => (
        <div key={wallet.id} className="border rounded-lg p-4 hover:bg-gray-50">
          <Link to={`/wallets/${wallet.id}`} className="block">
            <h4 className="font-medium text-gray-900">{wallet.name}</h4>
            <div className="mt-2 flex justify-between items-center">
              <div className="text-sm text-gray-500">
                {wallet.recipientAddresses.length} recipient{wallet.recipientAddresses.length !== 1 ? 's' : ''}
              </div>
              <span className="text-blue-500 text-sm">View Details →</span>
            </div>
          </Link>
        </div>
      ))}
    </div>
  );
};

export default WalletsList;
