import { useState, useEffect } from 'react';
import { useUserStore } from '../store/userStore';
import { Link } from 'react-router-dom';
import { 
  Briefcase, Bookmark, TrendingUp, LogOut, 
  Eye, MousePointer, CheckCircle, ArrowRight,
  User, Settings, Wallet
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/api';
import OpportunityCard from '../components/OpportunityCard';
import {
  PageTransition,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const Dashboard = () => {
  const user = useUserStore((state) => state.user);
  const logout = useUserStore((state) => state.logout);
  
  const [stats, setStats] = useState({
    savedCount: 0,
    earnings: 0,
    totalClicks: 0,
    totalViews: 0,
    applications: 0,
  });
  const [recommendations, setRecommendations] = useState([]);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [recsLoading, setRecsLoading] = useState(true);
  const [onboardingComplete, setOnboardingComplete] = useState(true);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    // Fetch profile first
    try {
      const profileRes = await api.get('users/profile/');
      setProfile(profileRes.data);
      // Update store with fresh profile data
      useUserStore.getState().setUser(profileRes.data);
    } catch (error) {
      console.warn('Profile fetch failed:', error.message);
    }

    // Fetch analytics summary
    try {
      const analyticsRes = await api.get('analytics/summary/');
      const data = analyticsRes.data || {};
      setStats(prev => ({
        ...prev,
        totalClicks: data.total_clicks || 0,
        totalViews: data.total_views || 0,
        applications: data.total_applications || 0,
      }));
    } catch (error) {
      console.warn('Analytics not available:', error.message);
    } finally {
      setAnalyticsLoading(false);
    }

    // Fetch saved count — try backend first, fallback to localStorage
    try {
      const savedRes = await api.get('users/saved/');
      setStats(prev => ({ 
        ...prev, 
        savedCount: savedRes.data.results?.length || savedRes.data.count || 0 
      }));
    } catch (error) {
      const localSaved = JSON.parse(localStorage.getItem('savedOpportunities') || '[]');
      setStats(prev => ({ ...prev, savedCount: localSaved.length }));
    }

    // Fetch earnings summary — THIS WORKS (200 from logs)
    try {
      const earningsRes = await api.get('users/earnings/summary/');
      const data = earningsRes.data || {};
      setStats(prev => ({ 
        ...prev, 
        earnings: data.total || data.total_earnings || 0 
      }));
    } catch (error) {
      const localEarnings = JSON.parse(localStorage.getItem('earnings') || '[]');
      const total = localEarnings.reduce((sum, e) => sum + (parseFloat(e.amount) || 0), 0);
      setStats(prev => ({ ...prev, earnings: total }));
    }

    // Fetch recommendations — FIXED URL: users/recommendations/ not opportunities/recommendations/
    try {
      const recsRes = await api.get('users/recommendations/?limit=6');
      setRecommendations(recsRes.data.results || recsRes.data || []);
    } catch (error) {
      console.warn('Recommendations fetch failed, trying fallback...');
      // Fallback: try opportunities/recommendations/ if users/ fails
      try {
        const fallbackRes = await api.get('opportunities/recommendations/?limit=6');
        setRecommendations(fallbackRes.data.results || fallbackRes.data || []);
      } catch (e) {
        console.warn('Both recommendation endpoints failed');
        setRecommendations([]);
      }
    } finally {
      setRecsLoading(false);
    }

    // Check onboarding
    try {
      const onboardRes = await api.get('users/onboarding/');
      setOnboardingComplete(onboardRes.data.completed || onboardRes.data.onboarding_complete || false);
    } catch (error) {
      setOnboardingComplete(true);
    }
  };

  return (
    <PageTransition>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <motion.div 
          className="mb-8 flex justify-between items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <h1 className="text-3xl font-heading font-bold text-gray-900">
              Welcome, {profile?.name || user?.name || 'Student'}!
            </h1>
            <p className="text-gray-500 mt-1">
              {profile?.experience_level || user?.experience_level || 'Beginner'} • 
              {profile?.skills?.length || user?.skills?.length || 0} skills
            </p>
          </motion.div>
          <div className="flex gap-3">
            <Link 
              to="/onboarding"
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 text-sm font-medium transition"
            >
              <User size={16} /> Edit Profile
            </Link>
            <motion.button 
              variants={itemVariants}
              onClick={logout}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50 text-sm font-medium transition"
            >
              <LogOut size={16} /> Logout
            </motion.button>
          </div>
        </motion.div>

        {/* Onboarding Alert */}
        {!onboardingComplete && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-gradient-to-r from-primary to-purple-600 rounded-xl p-6 text-white flex justify-between items-center"
          >
            <div>
              <h3 className="font-semibold text-lg">Complete your profile</h3>
              <p className="text-sm opacity-90">Add your skills and interests to get personalized recommendations</p>
            </div>
            <Link 
              to="/onboarding"
              className="px-4 py-2 bg-white text-primary rounded-lg font-medium text-sm hover:bg-gray-100 transition"
            >
              Get Started
            </Link>
          </motion.div>
        )}

        {/* Stats Grid */}
        <motion.div 
          className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Eye className="text-blue-600 h-5 w-5" />
              </div>
              <span className="text-gray-500 text-sm font-medium">Opportunities Viewed</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalViews}</p>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-purple-100 p-2 rounded-lg">
                <MousePointer className="text-primary h-5 w-5" />
              </div>
              <span className="text-gray-500 text-sm font-medium">Clicks Tracked</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.totalClicks}</p>
          </motion.div>

          <motion.div variants={itemVariants}>
          <Link to="/saved" className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition cursor-pointer block">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-orange-100 p-2 rounded-lg">
                <Bookmark className="text-accent h-5 w-5" />
              </div>
              <span className="text-gray-500 text-sm font-medium">Saved Jobs</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{stats.savedCount}</p>
          </Link>
          </motion.div>

          <motion.div variants={itemVariants}>
          <Link to="/earnings" className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition cursor-pointer block">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-green-100 p-2 rounded-lg">
                <Wallet className="text-green-600 h-5 w-5" />
              </div>
              <span className="text-gray-500 text-sm font-medium">Total Earnings</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">₹{stats.earnings.toLocaleString()}</p>
          </Link>
          </motion.div>
        </motion.div>

        {/* Quick Actions */}
        <motion.div 
          className="grid md:grid-cols-3 gap-4 mb-8"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants} className="bg-primary/5 border border-primary/20 rounded-xl p-6 flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-gray-900">Find new gigs</h3>
              <p className="text-gray-500 text-sm">Browse latest opportunities.</p>
            </div>
            <Link to="/opportunities" className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition text-sm">
              Browse
            </Link>
          </motion.div>
          
          <motion.div variants={itemVariants} className="bg-white border border-gray-200 rounded-xl p-6 flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-gray-900">Track Applications</h3>
              <p className="text-gray-500 text-sm">{stats.applications} active applications.</p>
            </div>
            <Link to="/applications" className="px-4 py-2 border border-primary text-primary rounded-lg font-medium hover:bg-gray-50 transition text-sm">
              View
            </Link>
          </motion.div>

          <motion.div variants={itemVariants} className="bg-white border border-gray-200 rounded-xl p-6 flex justify-between items-center">
            <div>
              <h3 className="font-semibold text-gray-900">Log Income</h3>
              <p className="text-gray-500 text-sm">Record your latest payment.</p>
            </div>
            <Link to="/earnings" className="px-4 py-2 border border-primary text-primary rounded-lg font-medium hover:bg-gray-50 transition text-sm">
              Add
            </Link>
          </motion.div>
        </motion.div>

        {/* Recommendations */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-heading font-bold text-gray-900">Recommended for You</h2>
            <Link to="/recommendations" className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
              View All <ArrowRight size={16} />
            </Link>
          </div>

          {recsLoading ? (
            <div className="py-8 text-center text-gray-400">Loading recommendations...</div>
          ) : recommendations.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {recommendations.map((opp) => (
                <motion.div key={opp.id} variants={itemVariants}>
                  <OpportunityCard opportunity={opp} />
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-xl p-8 text-center border border-gray-100">
              <p className="text-gray-500 mb-2">No recommendations yet</p>
              <p className="text-sm text-gray-400">Complete your profile to get personalized suggestions</p>
              <Link 
                to="/onboarding"
                className="mt-4 inline-block px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition"
              >
                Complete Profile
              </Link>
            </div>
          )}
        </motion.div>

      </div>
    </div>
    </PageTransition>
  );
};

export default Dashboard;