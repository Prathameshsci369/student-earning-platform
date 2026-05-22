import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Plus, Briefcase, Calendar, 
  CheckCircle, Clock, XCircle, ChevronDown, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/api';
import {
  PageTransition,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const STATUS_OPTIONS = [
  { value: 'applied', label: 'Applied', color: 'bg-blue-100 text-blue-700', icon: Clock },
  { value: 'interview', label: 'Interview', color: 'bg-yellow-100 text-yellow-700', icon: Calendar },
  { value: 'offer', label: 'Offer', color: 'bg-green-100 text-green-700', icon: CheckCircle },
  { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
  { value: 'accepted', label: 'Accepted', color: 'bg-purple-100 text-purple-700', icon: CheckCircle },
];

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    opportunity_title: '',
    company: '',
    platform: '',
    status: 'applied',
    notes: '',
    applied_date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await api.get('analytics/applications/');
      setApplications(res.data.results || res.data || []);
    } catch (error) {
      console.warn('Applications endpoint not ready, using localStorage');
      const localApps = JSON.parse(localStorage.getItem('applications') || '[]');
      setApplications(localApps);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.post('analytics/applications/', formData);
      setApplications(prev => [res.data, ...prev]);
    } catch (error) {
      const newApp = {
        id: `local_${Date.now()}`,
        ...formData,
        created_at: new Date().toISOString()
      };
      const localApps = JSON.parse(localStorage.getItem('applications') || '[]');
      localApps.unshift(newApp);
      localStorage.setItem('applications', JSON.stringify(localApps));
      setApplications(prev => [newApp, ...prev]);
    }
    setShowForm(false);
    setFormData({
      opportunity_title: '',
      company: '',
      platform: '',
      status: 'applied',
      notes: '',
      applied_date: new Date().toISOString().split('T')[0]
    });
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`analytics/applications/${id}/`, { status: newStatus });
      setApplications(prev => prev.map(app => 
        app.id === id ? { ...app, status: newStatus } : app
      ));
    } catch (error) {
      const localApps = JSON.parse(localStorage.getItem('applications') || '[]');
      const updated = localApps.map(app => 
        app.id === id ? { ...app, status: newStatus } : app
      );
      localStorage.setItem('applications', JSON.stringify(updated));
      setApplications(updated);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this application?')) return;
    try {
      await api.delete(`analytics/applications/${id}/`);
      setApplications(prev => prev.filter(app => app.id !== id));
    } catch (error) {
      const localApps = JSON.parse(localStorage.getItem('applications') || '[]');
      const filtered = localApps.filter(app => app.id !== id);
      localStorage.setItem('applications', JSON.stringify(filtered));
      setApplications(filtered);
    }
  };

  const getStatusStyle = (status) => {
    return STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];
  };

  const stats = {
    total: applications.length,
    applied: applications.filter(a => a.status === 'applied').length,
    interview: applications.filter(a => a.status === 'interview').length,
    offer: applications.filter(a => a.status === 'offer').length,
    accepted: applications.filter(a => a.status === 'accepted').length,
  };

  return (
    <PageTransition>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Link to="/dashboard" className="text-gray-500 hover:text-gray-900 transition">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900">Application Tracker</h1>
            <p className="text-gray-500 mt-1">Track your job applications and their status</p>
          </div>
        </div>

        {/* Stats */}
        <motion.div 
          className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {[
            { label: 'Total', value: stats.total, color: 'bg-gray-100 text-gray-700' },
            { label: 'Applied', value: stats.applied, color: 'bg-blue-100 text-blue-700' },
            { label: 'Interview', value: stats.interview, color: 'bg-yellow-100 text-yellow-700' },
            { label: 'Offer', value: stats.offer, color: 'bg-green-100 text-green-700' },
            { label: 'Accepted', value: stats.accepted, color: 'bg-purple-100 text-purple-700' },
          ].map((stat, i) => (
            <motion.div 
              key={i}
              variants={itemVariants}
              className={`${stat.color} p-4 rounded-xl text-center`}
            >
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs font-medium mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </motion.div>

        {/* Add Button */}
        <div className="mb-6">
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition"
          >
            <Plus size={18} /> {showForm ? 'Cancel' : 'Add Application'}
          </button>
        </div>

        {/* Form */}
        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit}
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8 space-y-4"
            >
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Opportunity Title *</label>
                  <input
                    type="text"
                    value={formData.opportunity_title}
                    onChange={(e) => setFormData({...formData, opportunity_title: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Frontend Developer"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Company/Platform *</label>
                  <input
                    type="text"
                    value={formData.company}
                    onChange={(e) => setFormData({...formData, company: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary"
                    placeholder="Upwork, Google, etc."
                    required
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Platform</label>
                  <input
                    type="text"
                    value={formData.platform}
                    onChange={(e) => setFormData({...formData, platform: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary"
                    placeholder="RemoteOK, LinkedIn"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Applied Date</label>
                  <input
                    type="date"
                    value={formData.applied_date}
                    onChange={(e) => setFormData({...formData, applied_date: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({...formData, notes: e.target.value})}
                  className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary"
                  rows="2"
                  placeholder="Interview scheduled for..."
                />
              </div>
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-green-700 transition"
              >
                Save Application
              </button>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Applications List */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
            <h3 className="font-semibold">Your Applications</h3>
            <span className="text-sm text-gray-500">{applications.length} total</span>
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : applications.length === 0 ? (
            <div className="p-8 text-center">
              <Briefcase size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No applications tracked yet</p>
              <p className="text-sm text-gray-400 mt-1">Click "Add Application" to start tracking</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {applications.map((app) => {
                const statusStyle = getStatusStyle(app.status);
                const StatusIcon = statusStyle.icon;
                
                return (
                  <div key={app.id} className="p-4 hover:bg-gray-50 group">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h4 className="font-semibold text-gray-900">{app.opportunity_title}</h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${statusStyle.color}`}>
                            <StatusIcon size={12} />
                            {statusStyle.label}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500">{app.company} {app.platform && `• ${app.platform}`}</p>
                        <p className="text-xs text-gray-400 mt-1">Applied: {app.applied_date}</p>
                        {app.notes && <p className="text-sm text-gray-600 mt-2 bg-gray-50 p-2 rounded">{app.notes}</p>}
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <select
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          className="text-sm border border-gray-200 rounded-lg px-2 py-1 outline-none focus:ring-2 focus:ring-primary"
                        >
                          {STATUS_OPTIONS.map(s => (
                            <option key={s.value} value={s.value}>{s.label}</option>
                          ))}
                        </select>
                        <button
                          onClick={() => handleDelete(app.id)}
                          className="text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
    </PageTransition>
  );
};

export default Applications;