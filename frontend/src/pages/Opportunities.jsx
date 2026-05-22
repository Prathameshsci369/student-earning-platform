import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { motion } from 'framer-motion';
import OpportunityCard from '../components/OpportunityCard';
import FilterSidebar from '../components/FilterSidebar';
import api from '../api/api';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
  LoadingSpinner,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const Opportunities = () => {
  const [opportunities, setOpportunities] = useState([]);
  const [savedIds, setSavedIds] = useState([]); 
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [lastDocId, setLastDocId] = useState(null);

  const [filters, setFilters] = useState({
    skills: [],
    skill_level: '',
    category: [],
    platform: [],
    income_type: [],
    search: '',
    sort: 'date_posted',
    order: 'desc',
  });

  // Build query params from filters
  const buildQueryParams = useCallback((cursor = null) => {
    const params = new URLSearchParams();
    
    // Add filters
    if (filters.skills.length > 0) params.append('skills', filters.skills.join(','));
    if (filters.skill_level) params.append('skill_level', filters.skill_level);
    if (filters.category.length > 0) params.append('category', filters.category.join(','));
    if (filters.platform.length > 0) params.append('platform', filters.platform.join(','));
    if (filters.income_type.length > 0) params.append('income_type', filters.income_type.join(','));
    if (filters.search) params.append('search', filters.search);
    
    // Sorting
    params.append('sort', filters.sort);
    params.append('order', filters.order);
    
    // Pagination
    params.append('limit', '20');
    if (cursor) params.append('last_doc_id', cursor);
    
    return params.toString();
  }, [filters]);

  // Fetch opportunities (initial or with new filters)
  const fetchOpportunities = useCallback(async (isInitial = true) => {
    if (isInitial) {
      setLoading(true);
      setLastDocId(null);
      setHasMore(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const queryString = buildQueryParams(isInitial ? null : lastDocId);
      const response = await api.get(`opportunities/?${queryString}`);
      
      const results = response.data.results || [];
      const nextCursor = response.data.next_cursor || null;

      if (isInitial) {
        setOpportunities(results);
      } else {
        setOpportunities(prev => [...prev, ...results]);
      }

      setLastDocId(nextCursor);
      setHasMore(!!nextCursor && results.length === 20);
    } catch (error) {
      console.error("Error fetching opportunities:", error);
      if (isInitial) setOpportunities([]);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [buildQueryParams, lastDocId]);

  // Initial load
  useEffect(() => {
    fetchOpportunities(true);
  }, []); // Only on mount

  // Refetch when filters change (debounced)
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchOpportunities(true);
    }, 300);
    return () => clearTimeout(timer);
  }, [filters]); // eslint-disable-line react-hooks/exhaustive-deps

  // Infinite scroll handler
  useEffect(() => {
    const handleScroll = () => {
      if (loadingMore || !hasMore || loading) return;
      
      const scrollPosition = window.innerHeight + window.scrollY;
      const threshold = document.documentElement.scrollHeight - 500;
      
      if (scrollPosition >= threshold) {
        fetchOpportunities(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loadingMore, hasMore, loading, fetchOpportunities]);

  // Fetch saved jobs
  useEffect(() => {
    const fetchSaved = async () => {
      const token = localStorage.getItem('token');
      if (!token) return;

      try {
        const res = await api.get('users/saved/');
        const ids = res.data.results?.map(item => item.id) || [];
        setSavedIds(ids);
      } catch (error) {
        // Silently fail if endpoint not ready
        if (error.response?.status === 404) {
          console.warn('Saved jobs endpoint not ready');
        } else {
          console.error("Error fetching saved jobs", error);
        }
      }
    };

    fetchSaved();
  }, []);

  // Add this inside Opportunities component, alongside handleSaveToggle:

const handleSaveToggle = (id, isNowSaved) => {
  if (isNowSaved) {
    setSavedIds(prev => [...prev, id]);
    // Also save to localStorage as backup
    const localSaved = JSON.parse(localStorage.getItem('savedOpportunities') || '[]');
    const opp = opportunities.find(o => o.id === id);
    if (opp && !localSaved.find(s => s.id === id)) {
      localSaved.push(opp);
      localStorage.setItem('savedOpportunities', JSON.stringify(localSaved));
    }
  } else {
    setSavedIds(prev => prev.filter(itemId => itemId !== id));
    // Remove from localStorage too
    const localSaved = JSON.parse(localStorage.getItem('savedOpportunities') || '[]');
    const filtered = localSaved.filter(s => s.id !== id);
    localStorage.setItem('savedOpportunities', JSON.stringify(filtered));
  }
};

  const handleApplyFilters = () => {
    fetchOpportunities(true);
  };

  return (
    <PageTransition>
    <div className="bg-gray-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="text-3xl font-heading font-bold text-gray-900">Browse Opportunities</h1>
          <p className="text-gray-500 mt-1">Find your next earning opportunity</p>
        </div>

        <div className="mb-8">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
            <input 
              type="text"
              placeholder="Search by title or platform..."
              value={filters.search}
              onChange={(e) => setFilters({...filters, search: e.target.value})}
              className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-primary focus:ring-1 focus:ring-primary outline-none transition"
            />
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          
          <aside className="w-full md:w-64 flex-shrink-0">
            <FilterSidebar 
              filters={filters} 
              setFilters={setFilters} 
              onApply={handleApplyFilters}
            />
          </aside>

          <main className="flex-grow">
            
            <div className="mb-4 text-sm text-gray-500 flex justify-between items-center">
              <span>{loading ? 'Loading...' : `Showing ${opportunities.length} results`}</span>
              {hasMore && !loading && (
                <span className="text-xs text-gray-400">Scroll to load more</span>
              )}
            </div>

            {!loading && opportunities.length > 0 ? (
              <>
                <motion.div 
                  className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6"
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  {opportunities.map((opp) => (
                    <motion.div key={opp.id} variants={itemVariants}>
                    <OpportunityCard 
                      opportunity={opp} 
                      isSaved={savedIds.includes(opp.id)} 
                      onSaveToggle={handleSaveToggle}
                    />
                    </motion.div>
                  ))}
                </motion.div>
                
                {/* Loading more indicator */}
                {loadingMore && (
                  <div className="py-8 text-center">
                    <LoadingSpinner />
                    <p className="text-sm text-gray-500 mt-2">Loading more...</p>
                  </div>
                )}
                
                {/* End of results */}
                {!hasMore && opportunities.length > 0 && (
                  <div className="py-8 text-center text-sm text-gray-400">
                    You've seen all opportunities
                  </div>
                )}
              </>
            ) : !loading && opportunities.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border border-gray-100">
                <p className="text-gray-500">No opportunities match your filters.</p>
                <button 
                  onClick={() => setFilters({
                    skills: [],
                    skill_level: '',
                    category: [],
                    platform: [],
                    income_type: [],
                    search: '',
                    sort: 'date_posted',
                    order: 'desc',
                  })}
                  className="mt-4 text-primary font-semibold hover:underline"
                >
                  Clear All Filters
                </button>
              </div>
            ) : (
              <div className="py-16 text-center">
                <LoadingSpinner />
                <p className="text-sm text-gray-500 mt-4">Loading opportunities...</p>
              </div>
            )}

          </main>
        </div>

      </div>
    </div>
    </PageTransition>
  );
};

export default Opportunities;