import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Search, Filter } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../api/api';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
  LoadingSpinner,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const categoryOptions = ["All", "E-commerce", "Software", "Finance", "Education", "Hosting", "Other"];

const AffiliatePrograms = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchPrograms();
  }, [category]);

  const fetchPrograms = async () => {
    setLoading(true);
    try {
      const url = category === 'All' 
        ? 'affiliate-programs/' 
        : `affiliate-programs/?category=${encodeURIComponent(category)}`;
      const res = await api.get(url);
      setPrograms(res.data.results || res.data || []);
    } catch (error) {
      console.error('Error fetching affiliate programs:', error);
      setPrograms([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredPrograms = programs.filter(p => 
    search === '' || 
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.description?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageTransition>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Link to="/dashboard" className="text-gray-500 hover:text-gray-900 transition">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900">Affiliate Programs</h1>
            <p className="text-gray-500 mt-1">Earn commissions by promoting these programs</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search programs..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {categoryOptions.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition ${
                  category === cat 
                    ? 'bg-primary text-white' 
                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Programs Grid */}
        {loading ? (
          <div className="py-16 text-center">
            <LoadingSpinner />
            <p className="text-gray-500 mt-4">Loading programs...</p>
          </div>
        ) : filteredPrograms.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
            <p className="text-gray-500">No affiliate programs found.</p>
          </div>
        ) : (
          <motion.div 
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {filteredPrograms.map((program) => (
              <motion.div 
                key={program.id} 
                variants={itemVariants}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-primary/10 p-3 rounded-lg">
                    <span className="text-2xl">{program.icon || '💰'}</span>
                  </div>
                  <span className="text-xs font-medium bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {program.category || 'General'}
                  </span>
                </div>
                
                <h3 className="font-heading font-semibold text-lg text-gray-900 mb-2">
                  {program.name}
                </h3>
                <p className="text-sm text-gray-600 mb-4 line-clamp-3">
                  {program.description}
                </p>
                
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Commission</span>
                    <span className="font-medium text-green-600">{program.commission_rate || 'Variable'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Cookie Duration</span>
                    <span className="font-medium text-gray-700">{program.cookie_duration || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Payout Threshold</span>
                    <span className="font-medium text-gray-700">{program.payout_threshold || 'N/A'}</span>
                  </div>
                </div>

                <a
                  href={program.signup_link || program.external_link || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 w-full py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition text-sm"
                >
                  Join Program <ExternalLink size={14} />
                </a>
              </motion.div>
            ))}
          </motion.div>
        )}

      </div>
    </div>
    </PageTransition>
  );
};

export default AffiliatePrograms;