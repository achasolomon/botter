import React, { useState } from 'react';
import ConfigurationForm from './components/ConfigurationForm';
import WithdrawalTrigger from './components/WithdrawalTrigger';
import HistoryTable from './components/HistoryTable';
import AttemptDetailsView from './components/AttemptDetailsView';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('config');
  const [selectedAttemptId, setSelectedAttemptId] = useState<number | null>(null);

  const handleWithdrawalTriggered = (attemptId: number) => {
    // Switch to history tab and select the new attempt
    setActiveTab('history');
    setSelectedAttemptId(attemptId);
  };

  const handleSelectAttempt = (attemptId: number) => {
    setSelectedAttemptId(attemptId);
    setActiveTab('details');
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-blue-600 text-white shadow-md">
        <div className="container mx-auto px-4 py-6">
          <h1 className="text-3xl font-bold">Pi Network Withdrawal Bot</h1>
          <p className="mt-2">Automated withdrawal management system</p>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <nav className="flex border-b border-gray-300">
            <button
              className={`py-3 px-6 font-medium ${
                activeTab === 'config'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-blue-500'
              }`}
              onClick={() => setActiveTab('config')}
            >
              Configuration
            </button>
            <button
              className={`py-3 px-6 font-medium ${
                activeTab === 'trigger'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-blue-500'
              }`}
              onClick={() => setActiveTab('trigger')}
            >
              Trigger Withdrawal
            </button>
            <button
              className={`py-3 px-6 font-medium ${
                activeTab === 'history'
                  ? 'text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-500 hover:text-blue-500'
              }`}
              onClick={() => setActiveTab('history')}
            >
              History
            </button>
            {selectedAttemptId && (
              <button
                className={`py-3 px-6 font-medium ${
                  activeTab === 'details'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-500 hover:text-blue-500'
                }`}
                onClick={() => setActiveTab('details')}
              >
                Attempt #{selectedAttemptId} Details
              </button>
            )}
          </nav>
        </div>

        <div className="mt-6">
          {activeTab === 'config' && <ConfigurationForm />}
          {activeTab === 'trigger' && <WithdrawalTrigger onWithdrawalTriggered={handleWithdrawalTriggered} />}
          {activeTab === 'history' && <HistoryTable selectedAttemptId={selectedAttemptId} onSelectAttempt={handleSelectAttempt} />}
          {activeTab === 'details' && <AttemptDetailsView attemptId={selectedAttemptId} />}
        </div>
      </div>

      <footer className="bg-gray-800 text-white py-6 mt-12">
        <div className="container mx-auto px-4 text-center">
          <p>Pi Network Withdrawal Bot &copy; {new Date().getFullYear()}</p>
          <p className="text-sm mt-2 text-gray-400">
            This tool is designed to automate Pi Network withdrawals. Use responsibly.
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
