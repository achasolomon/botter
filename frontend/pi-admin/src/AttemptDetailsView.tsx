import React, { useState, useEffect } from 'react';
import { getWithdrawalDetails, getLogs } from '../lib/api';

interface AttemptDetailsProps {
  attemptId: number | null;
}

interface LogEntry {
  log_id: number;
  timestamp: string;
  log_level: string;
  source: string;
  message: string;
  withdrawal_attempt_id: number | null;
}

interface AttemptDetails {
  attempt: {
    attempt_id: number;
    start_time: string;
    end_time: string | null;
    status: string;
    recipient_address: string;
    withdrawal_amount: number;
    result_message: string | null;
  };
  logs: LogEntry[];
}

const AttemptDetailsView: React.FC<AttemptDetailsProps> = ({ attemptId }) => {
  const [details, setDetails] = useState<AttemptDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDetails = async () => {
      if (!attemptId) return;
      
      try {
        setLoading(true);
        setError(null);
        
        const result = await getWithdrawalDetails(attemptId);
        setDetails(result);
      } catch (err: any) {
        console.error(`Failed to fetch details for attempt ${attemptId}:`, err);
        setError(`Failed to fetch attempt details: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [attemptId]);

  const formatDateTime = (dateTimeStr: string | null) => {
    if (!dateTimeStr) return 'N/A';
    return new Date(dateTimeStr).toLocaleString();
  };

  const getLogLevelClass = (level: string) => {
    switch (level) {
      case 'INFO':
        return 'text-blue-700';
      case 'WARN':
        return 'text-yellow-700';
      case 'ERROR':
        return 'text-red-700';
      case 'DEBUG':
        return 'text-gray-700';
      default:
        return 'text-gray-700';
    }
  };

  if (!attemptId) {
    return (
      <div className="bg-white shadow-md rounded-lg p-6">
        <p className="text-gray-500 text-center">Select a withdrawal attempt to view details.</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-md rounded-lg p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Attempt Details #{attemptId}</h2>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      {loading ? (
        <div className="text-center py-4">Loading details...</div>
      ) : details ? (
        <div>
          <div className="mb-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gray-50 p-4 rounded">
              <h3 className="font-semibold text-gray-700 mb-2">Status</h3>
              <div className={`inline-block px-3 py-1 rounded-full text-sm ${
                details.attempt.status === 'SUCCESS' ? 'bg-green-100 text-green-800' :
                details.attempt.status === 'FAILED' || details.attempt.status === 'ERROR' ? 'bg-red-100 text-red-800' :
                details.attempt.status === 'RUNNING' ? 'bg-blue-100 text-blue-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {details.attempt.status}
              </div>
            </div>
            
            <div className="bg-gray-50 p-4 rounded">
              <h3 className="font-semibold text-gray-700 mb-2">Timing</h3>
              <p><span className="text-gray-600">Started:</span> {formatDateTime(details.attempt.start_time)}</p>
              <p><span className="text-gray-600">Ended:</span> {formatDateTime(details.attempt.end_time)}</p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded">
              <h3 className="font-semibold text-gray-700 mb-2">Withdrawal Details</h3>
              <p><span className="text-gray-600">Amount:</span> {details.attempt.withdrawal_amount.toFixed(8)}</p>
              <p><span className="text-gray-600">Recipient:</span> <span className="text-xs break-all">{details.attempt.recipient_address}</span></p>
            </div>
            
            <div className="bg-gray-50 p-4 rounded">
              <h3 className="font-semibold text-gray-700 mb-2">Result</h3>
              <p className="text-sm break-words">{details.attempt.result_message || 'No result message available.'}</p>
            </div>
          </div>
          
          <h3 className="text-xl font-semibold mb-3 text-gray-800">Audit Log</h3>
          <div className="bg-gray-50 p-4 rounded overflow-auto max-h-96">
            {details.logs.length === 0 ? (
              <p className="text-gray-500">No logs available for this attempt.</p>
            ) : (
              <table className="min-w-full">
                <thead>
                  <tr>
                    <th className="py-2 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Time</th>
                    <th className="py-2 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Level</th>
                    <th className="py-2 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Source</th>
                    <th className="py-2 px-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Message</th>
                  </tr>
                </thead>
                <tbody>
                  {details.logs.map((log) => (
                    <tr key={log.log_id} className="hover:bg-gray-100">
                      <td className="py-2 px-4 text-xs text-gray-500">
                        {formatDateTime(log.timestamp)}
                      </td>
                      <td className="py-2 px-4">
                        <span className={`text-xs font-medium ${getLogLevelClass(log.log_level)}`}>
                          {log.log_level}
                        </span>
                      </td>
                      <td className="py-2 px-4 text-sm">
                        {log.source}
                      </td>
                      <td className="py-2 px-4 text-sm break-words">
                        {log.message}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      ) : (
        <div className="text-center py-4">No details available.</div>
      )}
    </div>
  );
};

export default AttemptDetailsView;
