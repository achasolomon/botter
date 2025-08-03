import React from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '../../redux/slices/authSlice';
import { RoleName } from '../../redux/slices/userSlice';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const user = useSelector(selectUser);
  const isAdmin = user.roles.includes(RoleName.ADMIN);
  const isManager = user.roles.includes(RoleName.MANAGER);

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className="w-64 bg-gray-800 text-white">
        <div className="p-4">
          <h1 className="text-xl font-bold">Pi Network Bot</h1>
        </div>
        <nav className="mt-6">
          <ul>
            <li>
              <a href="/dashboard" className="block py-2 px-4 hover:bg-gray-700">
                Dashboard
              </a>
            </li>
            <li>
              <a href="/wallets" className="block py-2 px-4 hover:bg-gray-700">
                Wallets
              </a>
            </li>
            <li>
              <a href="/withdrawals" className="block py-2 px-4 hover:bg-gray-700">
                Withdrawals
              </a>
            </li>
            {/* Admin and Manager only menu items */}
            {(isAdmin || isManager) && (
              <li>
                <a href="/users" className="block py-2 px-4 hover:bg-gray-700">
                  Users
                </a>
              </li>
            )}
            {/* Admin only menu items */}
            {isAdmin && (
              <li>
                <a href="/audit-logs" className="block py-2 px-4 hover:bg-gray-700">
                  Audit Logs
                </a>
              </li>
            )}
            <li>
              <a href="/profile" className="block py-2 px-4 hover:bg-gray-700">
                Profile
              </a>
            </li>
          </ul>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow">
          <div className="flex justify-between items-center px-6 py-4">
            <h2 className="text-xl font-semibold text-gray-800">Pi Network Bot Admin</h2>
            <div className="flex items-center">
              <span className="mr-4 text-gray-600">
                {user.firstName} {user.lastName}
              </span>
              <button className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded">
                Logout
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
