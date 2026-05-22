import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../api/api';
import OpportunityCard from '../components/OpportunityCard';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
  LoadingSpinner,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchRecommendations();
  }, []);

  const fetchRecommendations = async () => {
    try {
      const res = await api.get('opportunities/recommendations/?limit=50');
      setRecommendations(res.data.results || []);
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      setError('Unable to load recommendations. Please complete your profile first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 flex items-center gap-4">
          <Link to="/dashboard" className="text-gray-500 hover:text-gray-900 transition">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900 flex items-center gap-2">
              <Sparkles className="text-primary" /> Recommended for You
            </h1>
            <p className="text-gray-500 mt-1">Personalized based on your skills and interests</p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center">
            <LoadingSpinner />
            <p className="text-gray-500 mt-4">Analyzing your profile...</p>
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl p-8 text-center border border-gray-100">
            <p className="text-gray-500 mb-4">{error}</p>
            <Link 
              to="/onboarding"
              className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition"
            >
              Complete Profile
            </Link>
          </div>
        ) : recommendations.length === 0 ? (
          <div className="bg-white rounded-xl p-8 text-center border border-gray-100">
            <p className="text-gray-500">No recommendations available right now.</p>
            <p className="text-sm text-gray-400 mt-1">Check back later or browse all opportunities</p>
            <Link 
              to="/opportunities"
              className="mt-4 inline-block px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark transition"
            >
              Browse All
            </Link>
          </div>
        ) : (
          <motion.div 
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {recommendations.map((opp) => (
              <motion.div key={opp.id} variants={itemVariants}>
                <OpportunityCard opportunity={opp} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
    </PageTransition>
  );
};

export default Recommendations;