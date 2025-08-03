import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGetWalletByIdQuery, useUpdateWalletMutation, useDeleteWalletMutation, useAddRecipientAddressMutation } from '../../redux/api/walletApi';
import DashboardLayout from '../components/layout/DashboardLayout';

const WalletDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const walletId = parseInt(id || '0');
  const navigate = useNavigate();
  
  const { data: wallet, isLoading, refetch } = useGetWalletByIdQuery(walletId);
  const [updateWallet, { isLoading: isUpdating }] = useUpdateWalletMutation();
  const [deleteWallet, { isLoading: isDeleting }] = useDeleteWalletMutation();
  const [addRecipientAddress, { isLoading: isAddingAddress }] = useAddRecipientAddressMutation();
  
  const [isEditMode, setIsEditMode] = useState(false);
  const [walletName, setWalletName] = useState('');
  const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
  const [newAddressLabel, setNewAddressLabel] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (wallet) {
      setWalletName(wallet.name);
    }
  }, [wallet]);

  const handleUpdateWallet = async () => {
    try {
      await updateWallet({ id: walletId, name: walletName }).unwrap();
      setIsEditMode(false);
      refetch();
    } catch (err: any) {
      setError(err.data?.message || 'Failed to update wallet');
    }
  };

  const handleDeleteWallet = async () => {
    try {
      await deleteWallet(walletId).unwrap();
      navigate('/wallets');
    } catch (err: any) {
      setError(err.data?.message || 'Failed to delete wallet');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addRecipientAddress({
        walletId,
        address: newAddress,
        label: newAddressLabel,
        isDefault: wallet?.recipientAddresses.length === 0 // First address is default
      }).unwrap();
      setIsAddAddressModalOpen(false);
      setNewAddressLabel('');
      setNewAddress('');
      refetch();
    } catch (err: any) {
      setError(err.data?.message || 'Failed to add recipient address');
    }
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="px-4 py-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/4"></div>
            <div className="h-32 bg-gray-200 rounded"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  if (!wallet) {
    return (
      <DashboardLayout>
        <div className="px-4 py-6">
          <div className="text-center py-12 bg-white rounded-lg shadow">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Wallet not found</h3>
            <p className="text-gray-500 mb-6">The wallet you're looking for doesn't exist or you don't have permission to view it.</p>
            <button
              onClick={() => navigate('/wallets')}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded"
            >
              Back to Wallets
            </button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="px-4 py-6">
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        <div className="flex justify-between items-center mb-6">
          {isEditMode ? (
            <div className="flex items-center">
              <input
                type="text"
                value={walletName}
                onChange={(e) => setWalletName(e.target.value)}
                className="shadow appearance-none border rounded py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline mr-2"
              />
              <button
                onClick={handleUpdateWallet}
                disabled={isUpdating}
                className={`bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded mr-2 ${
                  isUpdating ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isUpdating ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={() => {
                  setIsEditMode(false);
                  setWalletName(wallet.name);
                }}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
              >
                Cancel
              </button>
            </div>
          ) : (
            <h1 className="text-2xl font-semibold text-gray-800">{wallet.name}</h1>
          )}
          
          <div className="flex">
            {!isEditMode && (
              <button
                onClick={() => setIsEditMode(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded mr-2"
              >
                Edit Wallet
              </button>
            )}
            <button
              onClick={() => setIsDeleteModalOpen(true)}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
            >
              Delete Wallet
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Wallet Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Created On</p>
              <p className="font-medium">{formatDate(wallet.createdAt)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Last Updated</p>
              <p className="font-medium">{formatDate(wallet.updatedAt)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Passphrase Status</p>
              <p className="font-medium text-green-600">Securely Stored</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Recipient Addresses</h2>
            <button
              onClick={() => setIsAddAddressModalOpen(true)}
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
            >
              Add Address
            </button>
          </div>
          
          {wallet.recipientAddresses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p className="mb-4">No recipient addresses found.</p>
              <button
                onClick={() => setIsAddAddressModalOpen(true)}
                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded"
              >
                Add Your First Address
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Label
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Address
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Default
                    </th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {wallet.recipientAddresses.map((address) => (
                    <tr key={address.id}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{address.label}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">{address.address}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {address.isDefault ? (
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            Default
                          </span>
                        ) : (
                          <button className="text-xs text-blue-600 hover:text-blue-900">
                            Set as Default
                          </button>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button className="text-blue-600 hover:text-blue-900 mr-3">
                          Edit
                        </button>
                        <button className="text-red-600 hover:text-red-900">
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Address Modal */}
      {isAddAddressModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Add Recipient Address</h2>
            
            <form onSubmit={handleAddAddress}>
              <div className="mb-4">
                <label htmlFor="addressLabel" className="block text-gray-700 text-sm font-bold mb-2">
                  Label
                </label>
                <input
                  id="addressLabel"
                  type="text"
                  value={newAddressLabel}
                  onChange={(e) => setNewAddressLabel(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="My Pi Address"
                  required
                />
              </div>
              
              <div className="mb-6">
                <label htmlFor="address" className="block text-gray-700 text-sm font-bold mb-2">
                  Pi Address
                </label>
                <input
                  id="address"
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline"
                  placeholder="Enter Pi wallet address"
                  required
                />
              </div>
              
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setIsAddAddressModalOpen(false)}
                  className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isAddingAddress}
                  className={`bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded ${
                    isAddingAddress ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  {isAddingAddress ? 'Adding...' : 'Add Address'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Wallet Confirmation Modal */}
      {isDeleteModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Delete Wallet</h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this wallet? This action cannot be undone and all associated data will be permanently removed.
            </p>
            
            <div className="flex justify-end">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded mr-2"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteWallet}
                disabled={isDeleting}
                className={`bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded ${
                  isDeleting ? 'opacity-50 cursor-not-allowed' : ''
                }`}
              >
                {isDeleting ? 'Deleting...' : 'Delete Wallet'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default WalletDetailPage;
