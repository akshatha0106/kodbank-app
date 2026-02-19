import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const [balance, setBalance] = useState(0);
  const [userData, setUserData] = useState(null);
  const [transferForm, setTransferForm] = useState({
    receiverEmail: '',
    amount: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBalance();
  }, []);

  const fetchBalance = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/balance', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBalance(response.data.balance);
      setUserData(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate('/login');
      }
    }
  };

  const handleTransferChange = (e) => {
    setTransferForm({ ...transferForm, [e.target.name]: e.target.value });
  };

  const handleTransfer = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    setLoading(true);

    const amount = parseFloat(transferForm.amount);
    if (!amount || amount <= 0) {
      setMessage({ type: 'error', text: 'Please enter a valid amount' });
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        'http://localhost:5000/api/transfer',
        {
          receiverEmail: transferForm.receiverEmail,
          amount: amount
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      setBalance(response.data.user.balance);
      setMessage({ type: 'success', text: 'Transfer successful!' });
      setTransferForm({ receiverEmail: '', amount: '' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.error || 'Transfer failed'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">KodBank</h1>
            <p className="text-white/70">Welcome, {userData?.name || 'User'}</p>
          </div>
          <button
            onClick={handleLogout}
            className="px-6 py-2 bg-white/20 text-white rounded-xl hover:bg-white/30 transition-all duration-200 border border-white/30"
          >
            Logout
          </button>
        </div>

        {/* Balance Card */}
        <div className="backdrop-blur-lg bg-white/20 border border-white/30 rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/70 text-lg mb-1">Current Balance</p>
              <h2 className="text-5xl font-bold text-white">
                ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
            </div>
            <div className="w-16 h-16 bg-white/30 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Transfer Card */}
        <div className="backdrop-blur-lg bg-white/20 border border-white/30 rounded-2xl shadow-xl p-8">
          <h3 className="text-2xl font-bold text-white mb-6">Transfer Money</h3>

          {message.text && (
            <div
              className={`mb-4 p-3 rounded-lg text-sm ${
                message.type === 'success'
                  ? 'bg-green-500/20 border border-green-500/30 text-green-100'
                  : 'bg-red-500/20 border border-red-500/30 text-red-100'
              }`}
            >
              {message.text}
            </div>
          )}

          <form onSubmit={handleTransfer} className="space-y-4">
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                Receiver Email
              </label>
              <input
                type="email"
                name="receiverEmail"
                value={transferForm.receiverEmail}
                onChange={handleTransferChange}
                required
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent"
                placeholder="Enter receiver's email"
              />
            </div>

            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                Amount ($)
              </label>
              <input
                type="number"
                name="amount"
                value={transferForm.amount}
                onChange={handleTransferChange}
                required
                min="0.01"
                step="0.01"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-transparent"
                placeholder="Enter amount to transfer"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-6 bg-white text-indigo-600 font-semibold rounded-xl hover:bg-white/90 transition-all duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed mt-4"
            >
              {loading ? 'Processing...' : 'Transfer Money'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
