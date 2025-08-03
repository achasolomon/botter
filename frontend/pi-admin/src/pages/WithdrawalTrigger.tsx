import React, { useState } from 'react';
import { triggerWithdrawal } from '../lib/api';

interface WithdrawalTriggerProps {
  onWithdrawalTriggered?: (attemptId: number) => void;
}

const WithdrawalTrigger: React.FC<WithdrawalTriggerProps> = ({ onWithdrawalTriggered }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [attemptId, setAttemptId] = useState<number | null>(null);

  const handleTrigger = async () => {
    try {
      setLoading(true);
      setError(null);
      setSuccess(null);
      setAttemptId(null);
      
      const result = await triggerWithdrawal();
      
      setSuccess(`Withdrawal process initiated successfully. Attempt ID: ${result.attemptId}`);
      setAttemptId(result.attemptId);
      
      if (onWithdrawalTriggered) {
        onWithdrawalTriggered(result.attemptId);
      }
    } catch (err: any) {
      console.error('Failed to trigger withdrawal:', err);
      setError(`Failed to trigger withdrawal: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Trigger Withdrawal</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {success && (
        <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-4">
          {success}
        </div>
      )}
      
      <div className="mb-6">
        <p className="text-gray-700 mb-4">
          Click the button below to manually trigger the withdrawal process using your saved configuration.
        </p>
        <p className="text-sm text-gray-500 mb-4">
          <strong>Important:</strong> Ensure your configuration is set correctly before triggering. 
          The bot will attempt to log in to Pi Browser and perform the withdrawal immediately.
        </p>
        <p className="text-sm text-gray-500 mb-4">
          For optimal results, trigger the process approximately 30-40 minutes before the scheduled withdrawal time.
        </p>
      </div>
      
      <div className="flex items-center justify-between">
        <button
          onClick={handleTrigger}
          disabled={loading}
          className={`bg-green-500 hover:bg-green-700 text-white font-bold py-3 px-6 rounded-lg focus:outline-none focus:shadow-outline ${
            loading ? 'opacity-50 cursor-not-allowed' : ''
          }`}
        >
          {loading ? 'Processing...' : 'Start Withdrawal Process'}
        </button>
      </div>
      
      {attemptId && (
        <div className="mt-4">
          <p className="text-sm text-gray-700">
            You can track the progress of this withdrawal in the History tab using Attempt ID: <strong>{attemptId}</strong>
          </p>
        </div>
      )}
    </div>
  );
};

export default WithdrawalTrigger;
