import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import toast from 'react-hot-toast';
import { CreditCard, Banknote, Wallet as WalletIcon } from 'lucide-react';

const Wallet = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, updateWallet } = useAuth();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(location.state?.action || 'deposit');

  const handleDeposit = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 10) {
      toast.error('Minimum deposit amount is ₹10');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/wallet/add-money', {
        amount: numAmount,
        paymentMethod: 'razorpay'
      });
      
      if (response.data.success) {
        toast.success(`₹${numAmount} added successfully!`);
        updateWallet({ balance: response.data.data.newBalance });
        navigate('/passbook');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Deposit failed');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 100) {
      toast.error('Minimum withdrawal amount is ₹100');
      return;
    }

    if (!user?.isKycVerified) {
      toast.error('Please complete KYC verification first');
      navigate('/kyc');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post('/api/wallet/withdraw', {
        amount: numAmount,
        bankAccountDetails: {
          bankName: 'Demo Bank',
          accountNumber: 'XXXX1234',
          ifscCode: 'DEMO0001234'
        }
      });
      
      if (response.data.success) {
        toast.success(`Withdrawal of ₹${numAmount} initiated!`);
        updateWallet({ balance: response.data.data.newBalance });
        navigate('/passbook');
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Withdrawal failed');
    } finally {
      setLoading(false);
    }
  };

  const quickAmounts = activeTab === 'deposit' ? [100, 500, 1000, 5000] : [100, 500, 1000, 5000];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
        {/* Tabs */}
        <div className="flex border-b">
          <button
            onClick={() => setActiveTab('deposit')}
            className={`flex-1 py-4 font-semibold transition ${
              activeTab === 'deposit'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            <CreditCard className="w-5 h-5 inline mr-2" />
            Add Money
          </button>
          <button
            onClick={() => setActiveTab('withdraw')}
            className={`flex-1 py-4 font-semibold transition ${
              activeTab === 'withdraw'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                : 'text-gray-600 hover:text-blue-600'
            }`}
          >
            <Banknote className="w-5 h-5 inline mr-2" />
            Withdraw
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6">
            <label className="block text-gray-700 mb-2 font-medium">
              Enter Amount (₹)
            </label>
            <div className="relative">
              <WalletIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
                placeholder="0"
                min={activeTab === 'deposit' ? 10 : 100}
                step="1"
              />
            </div>
          </div>

          <div className="mb-6">
            <p className="text-gray-700 mb-2 font-medium">Quick Amounts</p>
            <div className="grid grid-cols-4 gap-3">
              {quickAmounts.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setAmount(amt.toString())}
                  className="py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 transition font-medium"
                >
                  ₹{amt}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={activeTab === 'deposit' ? handleDeposit : handleWithdraw}
            disabled={loading || !amount}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Processing...' : activeTab === 'deposit' ? 'Proceed to Pay' : 'Request Withdrawal'}
          </button>

          {activeTab === 'withdraw' && (
            <div className="mt-4 p-3 bg-yellow-50 rounded-lg text-sm text-yellow-800">
              Note: Withdrawals may take 2-3 business days to process.
              Minimum withdrawal: ₹100
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Wallet;