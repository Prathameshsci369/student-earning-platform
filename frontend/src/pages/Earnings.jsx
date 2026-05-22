import { useState, useEffect } from 'react';
import { PlusCircle, TrendingUp, Calendar, DollarSign, Trash2, BarChart3 } from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import api from '../api/api';
import {
  PageTransition,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const COLORS = ['#7C3AED', '#10B981', '#F59E0B', '#EF4444', '#3B82F6', '#8B5CF6'];

const Earnings = () => {
  const [earnings, setEarnings] = useState([]);
  const [summary, setSummary] = useState({ total: 0, monthly_avg: 0, best_month: 0 });
  const [byPlatform, setByPlatform] = useState([]);
  const [byMonth, setByMonth] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [activeTab, setActiveTab] = useState('list'); // 'list', 'charts'
  const [formData, setFormData] = useState({ 
    amount: '', 
    source: '', 
    notes: '',
    date_received: new Date().toISOString().split('T')[0]
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAllEarningsData();
  }, []);

  const fetchAllEarningsData = async () => {
    setLoading(true);
    
    // Fetch list
    let earningsList = [];
    try {
      const res = await api.get('users/earnings/');
      earningsList = res.data.items || [];
    } catch (error) {
      earningsList = JSON.parse(localStorage.getItem('earnings') || '[]');
    }
    setEarnings(earningsList);

    // Fetch summary
    try {
      const summaryRes = await api.get('users/earnings/summary/');
      const data = summaryRes.data || {};
      setSummary({
        total: data.total_earnings || data.total || 0,
        monthly_avg: data.monthly_average || data.monthly_avg || 0,
        best_month: data.best_month?.amount || 0,
        best_month_name: data.best_month?.month || 'N/A'
      });
    } catch (error) {
      const total = earningsList.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
      setSummary({ total, monthly_avg: 0, best_month: 0, best_month_name: 'N/A' });
    }

    // Fetch by-platform
    try {
      const platformRes = await api.get('users/earnings/by-platform/');
      const data = platformRes.data?.by_platform || {};
      setByPlatform(Object.entries(data).map(([name, stats]) => ({
        name,
        value: stats.total,
        count: stats.count,
        percentage: stats.percentage
      })));
    } catch (error) {
      // Calculate from list
      const platformMap = {};
      earningsList.forEach(e => {
        const source = e.source || 'Unknown';
        platformMap[source] = (platformMap[source] || 0) + parseFloat(e.amount || 0);
      });
      setByPlatform(Object.entries(platformMap).map(([name, value]) => ({ name, value })));
    }

    // Fetch by-month
    try {
      const monthRes = await api.get('users/earnings/by-month/');
      const data = monthRes.data?.monthly_data || [];
      setByMonth(data.map(m => ({
        month: m.month,
        amount: m.total,
        count: m.count
      })));
    } catch (error) {
      const monthMap = {};
      earningsList.forEach(e => {
        const month = e.date_received?.substring(0, 7) || 'Unknown';
        monthMap[month] = (monthMap[month] || 0) + parseFloat(e.amount || 0);
      });
      setByMonth(Object.entries(monthMap).map(([month, amount]) => ({ month, amount })).sort());
    }

    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    
    try {
      await api.post('users/earnings/', formData);
    } catch (error) {
      const localEarnings = JSON.parse(localStorage.getItem('earnings') || '[]');
      localEarnings.unshift({
        id: `local_${Date.now()}`,
        ...formData,
        amount: parseFloat(formData.amount)
      });
      localStorage.setItem('earnings', JSON.stringify(localEarnings));
    }
    
    setFormData({ amount: '', source: '', notes: '', date_received: new Date().toISOString().split('T')[0] });
    setShowForm(false);
    fetchAllEarningsData();
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this earning?')) return;
    try {
      await api.delete(`users/earnings/${id}/`);
    } catch (error) {
      const localEarnings = JSON.parse(localStorage.getItem('earnings') || '[]');
      localStorage.setItem('earnings', JSON.stringify(localEarnings.filter(e => e.id !== id)));
    }
    fetchAllEarningsData();
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <PageTransition>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Header */}
        <motion.div 
          className="flex justify-between items-center mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-3xl font-heading font-bold">Earnings Tracker</h1>
            <p className="text-gray-500">Track and analyze your freelance income</p>
          </motion.div>
          <div className="flex gap-3">
            <button 
              onClick={() => setActiveTab(activeTab === 'list' ? 'charts' : 'list')}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 transition"
            >
              <BarChart3 size={18} />
              {activeTab === 'list' ? 'View Charts' : 'View List'}
            </button>
            <button 
              onClick={() => setShowForm(!showForm)}
              className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition"
            >
              <PlusCircle size={18} /> Add Earning
            </button>
          </div>
        </motion.div>

        {/* Summary Cards */}
        <motion.div 
          className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="bg-gradient-to-br from-green-500 to-green-600 p-6 rounded-xl text-white shadow-lg">
            <DollarSign className="h-5 w-5 opacity-80 mb-2" />
            <p className="text-sm opacity-80">Total Earnings</p>
            <p className="text-3xl font-bold">₹{summary.total?.toLocaleString() || 0}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <TrendingUp className="h-5 w-5 text-blue-600 mb-2" />
            <p className="text-sm text-gray-500">Monthly Average</p>
            <p className="text-2xl font-bold text-gray-900">₹{summary.monthly_avg?.toLocaleString() || 0}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <Calendar className="h-5 w-5 text-purple-600 mb-2" />
            <p className="text-sm text-gray-500">Best Month</p>
            <p className="text-2xl font-bold text-gray-900">₹{summary.best_month?.toLocaleString() || 0}</p>
            <p className="text-xs text-gray-400">{summary.best_month_name}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <BarChart3 className="h-5 w-5 text-orange-600 mb-2" />
            <p className="text-sm text-gray-500">Total Entries</p>
            <p className="text-2xl font-bold text-gray-900">{earnings.length}</p>
          </motion.div>
        </motion.div>

        {/* Add Form */}
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8"
          >
            <h3 className="font-semibold mb-4">Log New Income</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹) *</label>
                  <input 
                    type="number" 
                    value={formData.amount}
                    onChange={(e) => setFormData({...formData, amount: e.target.value})}
                    className="border border-gray-200 rounded-lg p-3 w-full outline-none focus:ring-2 focus:ring-primary"
                    required
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input 
                    type="date"
                    value={formData.date_received}
                    onChange={(e) => setFormData({...formData, date_received: e.target.value})}
                    className="border border-gray-200 rounded-lg p-3 w-full outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Source *</label>
                <input 
                  type="text" 
                  placeholder="Upwork, Fiverr, Client name..."
                  value={formData.source}
                  onChange={(e) => setFormData({...formData, source: e.target.value})}
                  className="border border-gray-200 rounded-lg p-3 w-full outline-none focus:ring-2 focus:ring-primary"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea 
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="border border-gray-200 rounded-lg p-3 w-full outline-none focus:ring-2 focus:ring-primary"
                  rows="2"
                ></textarea>
              </div>
              <div className="flex gap-3">
                <button 
                  type="submit" 
                  disabled={submitting}
                  className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
                >
                  {submitting ? 'Saving...' : 'Save Income'}
                </button>
                <button 
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="border border-gray-300 text-gray-600 px-6 py-2 rounded-lg font-medium hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Charts View */}
        {activeTab === 'charts' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-8 mb-8"
          >
            {/* Monthly Trend */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="font-semibold mb-4">Monthly Earnings Trend</h3>
              {byMonth.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={byMonth}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => `₹${value}`} />
                    <Bar dataKey="amount" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-gray-400 text-center py-8">No monthly data available</p>
              )}
            </div>

            {/* By Platform */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <h3 className="font-semibold mb-4">Earnings by Platform</h3>
              {byPlatform.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie
                        data={byPlatform}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percentage }) => `${name}: ${percentage}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {byPlatform.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => `₹${value}`} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="space-y-3">
                    {byPlatform.map((p, i) => (
                      <div key={p.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="font-medium text-sm">{p.name}</span>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-gray-900">₹{p.value?.toLocaleString()}</p>
                          <p className="text-xs text-gray-500">{p.count} entries</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-gray-400 text-center py-8">No platform data available</p>
              )}
            </div>
          </motion.div>
        )}

        {/* List View */}
        {activeTab === 'list' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b bg-gray-50">
              <h3 className="font-semibold">History</h3>
              <span className="text-sm text-gray-500">{earnings.length} entries</span>
            </div>
            
            {loading ? (
              <div className="p-8 text-center text-gray-400">Loading...</div>
            ) : earnings.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-gray-400 mb-2">No earnings recorded yet.</p>
                <p className="text-sm text-gray-400">Click "Add Earning" to get started</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {earnings.map((item) => (
                  <li key={item.id} className="p-4 flex justify-between items-center hover:bg-gray-50 group">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-800">{item.source}</p>
                        <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">
                          {formatDate(item.date_received)}
                        </span>
                      </div>
                      {item.notes && <p className="text-xs text-gray-500 mt-1 truncate">{item.notes}</p>}
                    </div>
                    <div className="flex items-center gap-4 ml-4">
                      <span className="text-green-600 font-bold whitespace-nowrap">
                        +₹{parseFloat(item.amount).toLocaleString()}
                      </span>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

      </div>
    </div>
    </PageTransition>
  );
};

export default Earnings;