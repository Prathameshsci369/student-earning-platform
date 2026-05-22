import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { BookmarkX, ArrowLeft } from 'lucide-react';
import OpportunityCard from '../components/OpportunityCard';
import api from '../api/api';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const SavedJobs = () => {
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [useLocalFallback, setUseLocalFallback] = useState(false);

  useEffect(() => {
    fetchSaved();
  }, []);

  const fetchSaved = async () => {
    setLoading(true);
    try {
      const res = await api.get('users/saved/');
      const jobs = res.data.results || res.data || [];
      setSavedJobs(jobs);
      setUseLocalFallback(false);
    } catch (error) {
      console.warn('Backend saved jobs not available, using localStorage');
      const localSaved = JSON.parse(localStorage.getItem('savedOpportunities') || '[]');
      setSavedJobs(localSaved);
      setUseLocalFallback(true);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    try {
      await api.delete(`users/saved/${id}/`);
      setSavedJobs(prev => prev.filter(job => job.id !== id));
    } catch (error) {
      // localStorage fallback
      const localSaved = JSON.parse(localStorage.getItem('savedOpportunities') || '[]');
      const filtered = localSaved.filter(job => job.id !== id);
      localStorage.setItem('savedOpportunities', JSON.stringify(filtered));
      setSavedJobs(filtered);
    }
  };

  const handleSaveToggle = (id, isSaved) => {
    if (!isSaved) {
      handleRemove(id);
    }
  };

  return (
    <PageTransition>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        
        <div className="mb-6 flex items-center gap-4">
          <Link to="/dashboard" className="text-gray-500 hover:text-gray-900 transition">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-bold">Saved Opportunities</h1>
            {useLocalFallback && (
              <p className="text-xs text-orange-500 mt-1">Local Mode — syncing when backend is ready</p>
            )}
          </div>
        </div>
        
        {loading ? (
          <div className="py-16 text-center text-gray-400">Loading saved jobs...</div>
        ) : savedJobs.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <BookmarkX size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 text-lg mb-2">No saved jobs yet</p>
            <p className="text-sm text-gray-400 mb-6">Browse opportunities and save ones you're interested in</p>
            <Link 
              to="/opportunities"
              className="px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition"
            >
              Browse Opportunities
            </Link>
          </div>
        ) : (
          <motion.div 
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {savedJobs.map(job => (
              <motion.div key={job.id} variants={itemVariants}>
              <OpportunityCard 
                opportunity={job} 
                isSaved={true} 
                onSaveToggle={handleSaveToggle}
              />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
    </PageTransition>
  );
};

export default SavedJobs;