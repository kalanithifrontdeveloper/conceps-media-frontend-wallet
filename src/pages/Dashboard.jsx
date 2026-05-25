import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Wallet, TrendingUp, TrendingDown, Shield, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, wallet } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalDeposited: 0,
    totalWithdrawn: 0,
    currentBalance: 0
  });

  useEffect(() => {
    if (wallet) {
      setStats({
        totalDeposited: wallet.totalDeposited || 0,
        totalWithdrawn: wallet.totalWithdrawn || 0,
        currentBalance: wallet.balance || 0
      });
    }
  }, [wallet]);

  return (
    <div className="p-6">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">
          Welcome back, {user?.name?.split(' ')[0]}!
        </h1>
        <p className="text-gray-600 mt-1">Here's your wallet summary</p>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-6 mb-8 text-white">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-blue-100 text-sm">Total Balance</p>
            <p className="text-4xl font-bold">₹{stats.currentBalance.toFixed(2)}</p>
          </div>
          <div className="bg-white/20 p-3 rounded-full">
            <Wallet className="w-8 h-8" />
          </div>
        </div>
        <div className="flex justify-between pt-4 border-t border-white/20">
          <div>
            <p className="text-blue-100 text-xs">Total Deposited</p>
            <p className="font-semibold">₹{stats.totalDeposited.toFixed(2)}</p>
          </div>
          <div>
            <p className="text-blue-100 text-xs">Total Withdrawn</p>
            <p className="font-semibold">₹{stats.totalWithdrawn.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <button
          onClick={() => navigate('/wallet', { state: { action: 'deposit' } })}
          className="bg-green-50 hover:bg-green-100 p-6 rounded-xl transition group"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800">Add Money</h3>
            <div className="bg-green-500 p-2 rounded-full group-hover:scale-110 transition">
              <ArrowUpRight className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-gray-600 text-sm">Deposit money to your wallet</p>
        </button>

        <button
          onClick={() => navigate('/wallet', { state: { action: 'withdraw' } })}
          className="bg-orange-50 hover:bg-orange-100 p-6 rounded-xl transition group"
        >
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-lg font-semibold text-gray-800">Withdraw</h3>
            <div className="bg-orange-500 p-2 rounded-full group-hover:scale-110 transition">
              <ArrowDownRight className="w-5 h-5 text-white" />
            </div>
          </div>
          <p className="text-gray-600 text-sm">Withdraw funds to your bank</p>
        </button>
      </div>

      {/* KYC Status */}
      <div className="bg-gray-50 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-800">KYC Status</h3>
          </div>
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${user?.isKycVerified ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {user?.isKycVerified ? 'Verified' : 'Pending'}
          </span>
        </div>
        {!user?.isKycVerified && (
          <button
            onClick={() => navigate('/kyc')}
            className="mt-2 text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center gap-1"
          >
            Complete KYC to enable withdrawals →
          </button>
        )}
      </div>
    </div>
  );
};

export default Dashboard;