import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUserProfile();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUserProfile = async () => {
    try {
      const response = await axios.get('/api/auth/profile');
      setUser(response.data.data.user);
      setWallet(response.data.data.wallet);
    } catch (error) {
      console.error('Fetch profile error:', error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const login = async (mobileNumber, otpCode, name = null) => {
    try {
      const response = await axios.post('/api/auth/verify-otp', {
        mobileNumber,
        otpCode,
        name
      });
      
      const { token, user, wallet, isNewUser } = response.data.data;
      
      localStorage.setItem('token', token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setToken(token);
      setUser(user);
      setWallet(wallet);
      
      toast.success(response.data.message);
      return { success: true, isNewUser };
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
      return { success: false };
    }
  };

  const sendOtp = async (mobileNumber) => {
    try {
      await axios.post('/api/auth/send-otp', { mobileNumber });
      toast.success('OTP sent successfully');
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to send OTP');
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    delete axios.defaults.headers.common['Authorization'];
    setToken(null);
    setUser(null);
    setWallet(null);
    toast.success('Logged out successfully');
  };

  const updateWallet = (newWalletData) => {
    setWallet(prev => ({ ...prev, ...newWalletData }));
  };

  const value = {
    user,
    wallet,
    loading,
    isAuthenticated: !!token,
    login,
    sendOtp,
    logout,
    updateWallet
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};