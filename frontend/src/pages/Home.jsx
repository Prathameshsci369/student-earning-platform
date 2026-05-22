import { ArrowRight, Search, Filter, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import OpportunityCard from '../components/OpportunityCard';
import { mockOpportunities } from '../data/mockData';
import {
  PageTransition,
  StaggerContainer,
  StaggerItem,
  AnimatedButton,
  SlideUpWrapper,
  FadeInWrapper,
} from '../components/Animations/AnimationWrappers';
import { itemVariants, containerVariants } from '../animations/animationConfig';

const Home = () => {
  return (
    <PageTransition>
    <div className="bg-gray-50">
      
      {/* 1. HERO SECTION */}
      <section className="relative bg-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="text-center">
            <SlideUpWrapper delay={0.1}>
            <h1 className="font-heading text-4xl md:text-6xl font-bold text-gray-900 tracking-tight">
              Find Verified <span className="text-primary">Earning Opportunities</span>
            </h1>
            </SlideUpWrapper>
            
            <SlideUpWrapper delay={0.2}>
            <p className="mt-6 text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              Curated internships, freelancing gigs, and micro-tasks for students. Filter by skills, track earnings, and start earning today.
            </p>
            </SlideUpWrapper>
            
            {/* Search/CTA Area */}
            <motion.div 
              className="mt-10 flex flex-col sm:flex-row gap-4 justify-center"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <motion.div variants={itemVariants}>
              <Link 
                to="/opportunities" 
                className="inline-flex items-center justify-center gap-2 bg-primary text-white px-8 py-3 rounded-lg font-semibold text-lg hover:bg-primary-dark transition shadow-lg shadow-primary/30"
              >
                Browse Opportunities <ArrowRight size={20} />
              </Link>
              </motion.div>
              
              <motion.div variants={itemVariants}>
              <button className="inline-flex items-center justify-center gap-2 bg-white text-gray-700 px-8 py-3 rounded-lg font-semibold text-lg border border-gray-200 hover:bg-gray-50 transition">
                How It Works
              </button>
              </motion.div>
            </motion.div>
          </div>
        </div>
        
        {/* Decorative Gradient Blob */}
        <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-purple-100 rounded-full filter blur-3xl opacity-50"></div>
      </section>

      {/* 2. HOW IT WORKS */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInWrapper>
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl font-bold text-gray-900">How It Works</h2>
            <p className="mt-2 text-gray-500">Three simple steps to start earning</p>
          </div>
          </FadeInWrapper>

          <motion.div 
            className="grid md:grid-cols-3 gap-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {/* Step 1 */}
            <motion.div variants={itemVariants} className="bg-white p-8 rounded-xl text-center hover:shadow-md transition border border-gray-100">
              <div className="w-12 h-12 bg-primary-light/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search className="text-primary" size={24} />
              </div>
              <h3 className="font-heading font-semibold text-lg mb-2">1. Discover</h3>
              <p className="text-gray-500 text-sm">Browse opportunities from 15+ platforms aggregated just for you.</p>
            </motion.div>

            {/* Step 2 */}
            <motion.div variants={itemVariants} className="bg-white p-8 rounded-xl text-center hover:shadow-md transition border border-gray-100">
              <div className="w-12 h-12 bg-accent-light/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <Filter className="text-accent" size={24} />
              </div>
              <h3 className="font-heading font-semibold text-lg mb-2">2. Filter by Skills</h3>
              <p className="text-gray-500 text-sm">Select your skills like Python, Design, or Writing to find the perfect match.</p>
            </motion.div>

            {/* Step 3 */}
            <motion.div variants={itemVariants} className="bg-white p-8 rounded-xl text-center hover:shadow-md transition border border-gray-100">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <BarChart2 className="text-green-600" size={24} />
              </div>
              <h3 className="font-heading font-semibold text-lg mb-2">3. Track & Earn</h3>
              <p className="text-gray-500 text-sm">Apply, get hired, and track your earnings growth in one dashboard.</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 3. FEATURED OPPORTUNITIES */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FadeInWrapper>
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="font-heading text-3xl font-bold text-gray-900">Featured Opportunities</h2>
              <p className="mt-2 text-gray-500">Hand-picked opportunities for students</p>
            </div>
            <Link to="/opportunities" className="text-primary font-semibold hover:underline hidden sm:block">
              View All →
            </Link>
          </div>
          </FadeInWrapper>

          {/* Cards Grid */}
          <motion.div 
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {mockOpportunities.map((opp) => (
              <motion.div key={opp.id} variants={itemVariants}>
                <OpportunityCard opportunity={opp} />
              </motion.div>
            ))}
          </motion.div>
          
          <div className="mt-10 text-center sm:hidden">
             <Link to="/opportunities" className="text-primary font-semibold hover:underline">
              View All Opportunities →
            </Link>
          </div>
        </div>
      </section>

    </div>
    </PageTransition>
  );
};

export default Home;