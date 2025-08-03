// API client for interacting with the backend

const API_BASE_URL = 'http://localhost:3001/api';

// Configuration API
export const getConfig = async () => {
  const response = await fetch(`${API_BASE_URL}/config`);
  if (!response.ok) {
    throw new Error(`Failed to fetch configuration: ${response.statusText}`);
  }
  return response.json();
};

export const updateConfig = async (config: {
  passphrase: string;
  recipient_address: string;
  withdrawal_amount: number;
}) => {
  const response = await fetch(`${API_BASE_URL}/config`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(config),
  });
  
  if (!response.ok) {
    throw new Error(`Failed to update configuration: ${response.statusText}`);
  }
  
  return response.json();
};

// Bot API
export const triggerWithdrawal = async () => {
  const response = await fetch(`${API_BASE_URL}/bot/trigger`, {
    method: 'POST',
  });
  
  if (!response.ok) {
    throw new Error(`Failed to trigger withdrawal: ${response.statusText}`);
  }
  
  return response.json();
};

// Logs API
export interface LogsParams {
  page?: number;
  limit?: number;
  level?: string;
  source?: string;
  attempt_id?: number;
  start_date?: string;
  end_date?: string;
}

export const getLogs = async (params: LogsParams = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      queryParams.append(key, value.toString());
    }
  });
  
  const response = await fetch(`${API_BASE_URL}/logs?${queryParams.toString()}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch logs: ${response.statusText}`);
  }
  
  return response.json();
};

export const getWithdrawalHistory = async (params: { page?: number; limit?: number; status?: string } = {}) => {
  const queryParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined) {
      queryParams.append(key, value.toString());
    }
  });
  
  const response = await fetch(`${API_BASE_URL}/logs/history?${queryParams.toString()}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch withdrawal history: ${response.statusText}`);
  }
  
  return response.json();
};

export const getWithdrawalDetails = async (attemptId: number) => {
  const response = await fetch(`${API_BASE_URL}/logs/history/${attemptId}`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch withdrawal details: ${response.statusText}`);
  }
  
  return response.json();
};
