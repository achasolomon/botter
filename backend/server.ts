import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { WithdrawalStatus } from '../redux/slices/withdrawalSlice';

// Mock data
const mockUsers = [
  {
    id: 1,
    email: 'admin@example.com',
    firstName: 'Admin',
    lastName: 'User',
    roles: ['ADMIN'],
    isActive: true,
    lastLogin: '2025-06-01T12:00:00Z',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-06-01T12:00:00Z'
  },
  {
    id: 2,
    email: 'manager@example.com',
    firstName: 'Manager',
    lastName: 'User',
    roles: ['MANAGER'],
    isActive: true,
    lastLogin: '2025-06-01T10:00:00Z',
    createdAt: '2025-01-02T00:00:00Z',
    updatedAt: '2025-06-01T10:00:00Z'
  }
];

const mockWallets = [
  {
    id: 1,
    name: 'Main Pi Wallet',
    recipientAddresses: [
      {
        id: 1,
        address: 'pi1abc123def456ghi789jkl',
        label: 'Primary Address',
        isDefault: true
      }
    ],
    createdAt: '2025-05-01T00:00:00Z',
    updatedAt: '2025-05-01T00:00:00Z'
  },
  {
    id: 2,
    name: 'Secondary Pi Wallet',
    recipientAddresses: [
      {
        id: 2,
        address: 'pi2xyz987uvw654rst321',
        label: 'Savings Address',
        isDefault: true
      }
    ],
    createdAt: '2025-05-15T00:00:00Z',
    updatedAt: '2025-05-15T00:00:00Z'
  }
];

const mockWithdrawals = [
  {
    id: 1,
    walletId: 1,
    recipientAddressId: 1,
    amount: 100,
    status: WithdrawalStatus.COMPLETED,
    scheduledTime: '2025-05-10T10:00:00Z',
    startTime: '2025-05-10T10:00:00Z',
    endTime: '2025-05-10T10:05:00Z',
    wallet: {
      id: 1,
      name: 'Main Pi Wallet'
    },
    recipientAddress: {
      id: 1,
      address: 'pi1abc123def456ghi789jkl',
      label: 'Primary Address'
    },
    createdAt: '2025-05-09T00:00:00Z',
    updatedAt: '2025-05-10T10:05:00Z'
  },
  {
    id: 2,
    walletId: 2,
    recipientAddressId: 2,
    amount: 50,
    status: WithdrawalStatus.SCHEDULED,
    scheduledTime: '2025-06-15T14:00:00Z',
    wallet: {
      id: 2,
      name: 'Secondary Pi Wallet'
    },
    recipientAddress: {
      id: 2,
      address: 'pi2xyz987uvw654rst321',
      label: 'Savings Address'
    },
    createdAt: '2025-06-01T00:00:00Z',
    updatedAt: '2025-06-01T00:00:00Z'
  }
];

const mockAuditLogs = [
  {
    id: 1,
    level: 'INFO',
    source: 'AUTH',
    message: 'User login successful',
    userId: 1,
    metadata: { ip: '192.168.1.1' },
    createdAt: '2025-06-01T12:00:00Z',
    user: {
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User'
    }
  },
  {
    id: 2,
    level: 'INFO',
    source: 'WITHDRAWAL',
    message: 'Withdrawal completed successfully',
    userId: 1,
    metadata: { withdrawalId: 1, amount: 100 },
    createdAt: '2025-05-10T10:05:00Z',
    user: {
      id: 1,
      email: 'admin@example.com',
      firstName: 'Admin',
      lastName: 'User'
    }
  }
];

// Define handlers
export const handlers = [
  // Auth endpoints
  rest.post('/api/v1/auth/login', (req, res, ctx) => {
    const { email, password } = req.body as { email: string; password: string };
    
    if (email === 'admin@example.com' && password === 'password') {
      return res(
        ctx.status(200),
        ctx.json({
          success: true,
          data: {
            token: 'mock-jwt-token',
            refreshToken: 'mock-refresh-token',
            user: mockUsers[0]
          }
        })
      );
    }
    
    return res(
      ctx.status(401),
      ctx.json({
        success: false,
        message: 'Invalid email or password'
      })
    );
  }),
  
  rest.post('/api/v1/auth/refresh-token', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: {
          token: 'new-mock-jwt-token',
          refreshToken: 'new-mock-refresh-token'
        }
      })
    );
  }),
  
  // User endpoints
  rest.get('/api/v1/users', (req, res, ctx) => {
    const page = Number(req.url.searchParams.get('page')) || 1;
    const limit = Number(req.url.searchParams.get('limit')) || 10;
    
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: {
          users: mockUsers,
          total: mockUsers.length
        }
      })
    );
  }),
  
  rest.get('/api/v1/users/:id', (req, res, ctx) => {
    const { id } = req.params;
    const user = mockUsers.find(u => u.id === Number(id));
    
    if (user) {
      return res(
        ctx.status(200),
        ctx.json({
          success: true,
          data: user
        })
      );
    }
    
    return res(
      ctx.status(404),
      ctx.json({
        success: false,
        message: 'User not found'
      })
    );
  }),
  
  // Wallet endpoints
  rest.get('/api/v1/wallets', (req, res, ctx) => {
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: mockWallets
      })
    );
  }),
  
  rest.get('/api/v1/wallets/:id', (req, res, ctx) => {
    const { id } = req.params;
    const wallet = mockWallets.find(w => w.id === Number(id));
    
    if (wallet) {
      return res(
        ctx.status(200),
        ctx.json({
          success: true,
          data: wallet
        })
      );
    }
    
    return res(
      ctx.status(404),
      ctx.json({
        success: false,
        message: 'Wallet not found'
      })
    );
  }),
  
  rest.post('/api/v1/wallets', (req, res, ctx) => {
    const { name, passphrase } = req.body as { name: string; passphrase: string };
    
    const newWallet = {
      id: mockWallets.length + 1,
      name,
      recipientAddresses: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    return res(
      ctx.status(201),
      ctx.json({
        success: true,
        data: newWallet
      })
    );
  }),
  
  // Withdrawal endpoints
  rest.get('/api/v1/withdrawals', (req, res, ctx) => {
    const page = Number(req.url.searchParams.get('page')) || 1;
    const limit = Number(req.url.searchParams.get('limit')) || 10;
    const status = req.url.searchParams.get('status');
    
    let filteredWithdrawals = [...mockWithdrawals];
    
    if (status) {
      filteredWithdrawals = filteredWithdrawals.filter(w => w.status === status);
    }
    
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: {
          withdrawals: filteredWithdrawals,
          total: filteredWithdrawals.length
        }
      })
    );
  }),
  
  rest.get('/api/v1/withdrawals/:id', (req, res, ctx) => {
    const { id } = req.params;
    const withdrawal = mockWithdrawals.find(w => w.id === Number(id));
    
    if (withdrawal) {
      return res(
        ctx.status(200),
        ctx.json({
          success: true,
          data: withdrawal
        })
      );
    }
    
    return res(
      ctx.status(404),
      ctx.json({
        success: false,
        message: 'Withdrawal not found'
      })
    );
  }),
  
  rest.post('/api/v1/withdrawals/schedule', (req, res, ctx) => {
    const { walletId, recipientAddressId, amount, scheduledTime } = req.body as {
      walletId: number;
      recipientAddressId: number;
      amount: number;
      scheduledTime: string;
    };
    
    const wallet = mockWallets.find(w => w.id === walletId);
    const recipientAddress = wallet?.recipientAddresses.find(a => a.id === recipientAddressId);
    
    if (!wallet || !recipientAddress) {
      return res(
        ctx.status(400),
        ctx.json({
          success: false,
          message: 'Invalid wallet or recipient address'
        })
      );
    }
    
    const newWithdrawal = {
      id: mockWithdrawals.length + 1,
      walletId,
      recipientAddressId,
      amount,
      status: WithdrawalStatus.SCHEDULED,
      scheduledTime,
      wallet: {
        id: wallet.id,
        name: wallet.name
      },
      recipientAddress: {
        id: recipientAddress.id,
        address: recipientAddress.address,
        label: recipientAddress.label
      },
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    return res(
      ctx.status(201),
      ctx.json({
        success: true,
        data: newWithdrawal
      })
    );
  }),
  
  // Audit log endpoints
  rest.get('/api/v1/audit-logs', (req, res, ctx) => {
    const page = Number(req.url.searchParams.get('page')) || 1;
    const limit = Number(req.url.searchParams.get('limit')) || 50;
    
    return res(
      ctx.status(200),
      ctx.json({
        success: true,
        data: {
          logs: mockAuditLogs,
          total: mockAuditLogs.length
        }
      })
    );
  })
];

// Setup server
export const server = setupServer(...handlers);
