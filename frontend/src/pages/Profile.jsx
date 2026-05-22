import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Save, User, Mail, Award, Clock, 
  Heart, Zap, Edit3, Check, X, Camera
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../api/api';
import { useUserStore } from '../store/userStore';
import {
  PageTransition,
} from '../components/Animations/AnimationWrappers';
import { containerVariants, itemVariants } from '../animations/animationConfig';

const skillOptions = [
  "Python", "React", "JavaScript", "Writing", "SEO", 
  "Design", "Web Scraping", "Mobile Dev", "Data Entry",
  "Teaching", "Video Editing", "Social Media", "Translation",
  "Node.js", "Django", "Flutter", "WordPress"
];
const categoryOptions = [
  "Freelancing", "Blogging", "Micro-tasks", 
  "Tutoring", "Affiliate", "Content Creation"
];
const levelOptions = ["Beginner", "Intermediate", "Advanced"];

const Profile = () => {
  const { user, setUser } = useUserStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editMode, setEditMode] = useState({
    basic: false,
    skills: false,
    availability: false,
    interests: false
  });
  const [message, setMessage] = useState({ type: '', text: '' });

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    experience_level: 'Beginner',
    skills: [],
    availability: { type: 'daily', daily_hours: 2, weekly_hours: 10 },
    interested_categories: []
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('users/profile/');
      const data = res.data || {};
      setProfile(data);
      setFormData({
        name: data.name || '',
        email: data.email || '',
        experience_level: data.experience_level || 'Beginner',
        skills: data.skills || [],
        availability: data.availability || { type: 'daily', daily_hours: 2, weekly_hours: 10 },
        interested_categories: data.interested_categories || []
      });
      setUser(data);
    } catch (error) {
      showMessage('error', 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 3000);
  };

  const saveSection = async (section) => {
    setSaving(true);
    try {
      if (section === 'basic') {
        await api.put('users/profile/', {
          name: formData.name,
          experience_level: formData.experience_level
        });
      } else if (section === 'skills') {
        await api.put('users/skills/', { skills: formData.skills });
      } else if (section === 'availability') {
        await api.put('users/availability/', { availability: formData.availability });
      } else if (section === 'interests') {
        await api.put('users/interests/', { interested_categories: formData.interested_categories });
      }
      
      const fresh = await api.get('users/profile/');
      setProfile(fresh.data);
      setUser(fresh.data);
      setEditMode(prev => ({ ...prev, [section]: false }));
      showMessage('success', 'Saved successfully!');
    } catch (error) {
      showMessage('error', 'Failed to save changes');
    } finally {
      setSaving(false);
    }
  };

  const toggleSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const toggleCategory = (cat) => {
    setFormData(prev => ({
      ...prev,
      interested_categories: prev.interested_categories.includes(cat)
        ? prev.interested_categories.filter(c => c !== cat)
        : [...prev.interested_categories, cat]
    }));
  };

  const SectionHeader = ({ title, icon: Icon, section }) => (
    <div className="flex justify-between items-center mb-4">
      <div className="flex items-center gap-2">
        <Icon size={20} className="text-primary" />
        <h3 className="font-semibold text-lg">{title}</h3>
      </div>
      <button
        onClick={() => {
          if (editMode[section]) {
            // Cancel — reset to profile data
            setFormData(prev => ({
              ...prev,
              ...profile
            }));
          }
          setEditMode(prev => ({ ...prev, [section]: !prev[section] }));
        }}
        className={`flex items-center gap-1 px-3 py-1 rounded-lg text-sm font-medium transition ${
          editMode[section]
            ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            : 'bg-primary/10 text-primary hover:bg-primary/20'
        }`}
      >
        {editMode[section] ? <><X size={14} /> Cancel</> : <><Edit3 size={14} /> Edit</>}
      </button>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading profile...</div>
      </div>
    );
  }

  return (
    <PageTransition>
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        
        {/* Toast */}
        <AnimatePresence>
          {message.text && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`fixed top-4 right-4 px-6 py-3 rounded-xl shadow-lg z-50 ${
                message.type === 'success' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
              }`}
            >
              {message.text}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <Link to="/dashboard" className="text-gray-500 hover:text-gray-900 transition">
            <ArrowLeft size={24} />
          </Link>
          <div>
            <h1 className="text-3xl font-heading font-bold text-gray-900">Your Profile</h1>
            <p className="text-gray-500 mt-1">Manage your personal information and preferences</p>
          </div>
        </div>

        {/* Profile Card */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-6"
        >
          {/* Avatar & Basic Info */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <div className="flex items-center gap-6 mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-primary to-purple-600 rounded-full flex items-center justify-center text-white text-3xl font-bold">
                {profile?.name?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{profile?.name || 'Student'}</h2>
                <p className="text-gray-500">{profile?.email || 'No email'}</p>
                <span className="inline-block mt-2 px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                  {profile?.experience_level || 'Beginner'}
                </span>
              </div>
            </div>

            <SectionHeader title="Basic Information" icon={User} section="basic" />
            
            {editMode.basic ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Experience Level</label>
                  <div className="grid grid-cols-3 gap-3">
                    {levelOptions.map(level => (
                      <button
                        key={level}
                        onClick={() => setFormData({...formData, experience_level: level})}
                        className={`p-3 rounded-lg border text-sm font-medium transition ${
                          formData.experience_level === level 
                            ? 'border-primary bg-primary/5 text-primary' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {level}
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => saveSection('basic')}
                  disabled={saving}
                  className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition disabled:opacity-50"
                >
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-500">Full Name</p>
                  <p className="font-medium text-gray-900">{profile?.name || 'Not set'}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-500">Email</p>
                  <p className="font-medium text-gray-900">{profile?.email || 'Not set'}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-500">Experience</p>
                  <p className="font-medium text-gray-900">{profile?.experience_level || 'Not set'}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <p className="text-gray-500">Member Since</p>
                  <p className="font-medium text-gray-900">
                    {profile?.created_at ? new Date(profile.created_at).toLocaleDateString() : 'Recently'}
                  </p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Skills */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <SectionHeader title="Skills" icon={Zap} section="skills" />
            
            {editMode.skills ? (
              <div>
                <div className="flex flex-wrap gap-2 mb-4">
                  {skillOptions.map(skill => (
                    <button
                      key={skill}
                      onClick={() => toggleSkill(skill)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                        formData.skills.includes(skill)
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => saveSection('skills')}
                  disabled={saving}
                  className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition disabled:opacity-50"
                >
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Skills'}
                </button>
              </div>
            ) : (
              <div>
                {profile?.skills?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map(skill => (
                      <span key={skill} className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No skills added yet. Click Edit to add your skills.</p>
                )}
              </div>
            )}
          </motion.div>

          {/* Availability */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <SectionHeader title="Availability" icon={Clock} section="availability" />
            
            {editMode.availability ? (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Hours: <span className="text-primary font-bold">{formData.availability.daily_hours}h</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="8"
                    value={formData.availability.daily_hours}
                    onChange={(e) => setFormData({
                      ...formData,
                      availability: {...formData.availability, daily_hours: parseInt(e.target.value)}
                    })}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>1h</span>
                    <span>8h</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Weekly Hours: <span className="text-primary font-bold">{formData.availability.weekly_hours}h</span>
                  </label>
                  <input
                    type="range"
                    min="5"
                    max="40"
                    step="5"
                    value={formData.availability.weekly_hours}
                    onChange={(e) => setFormData({
                      ...formData,
                      availability: {...formData.availability, weekly_hours: parseInt(e.target.value)}
                    })}
                    className="w-full accent-primary"
                  />
                  <div className="flex justify-between text-xs text-gray-400 mt-1">
                    <span>5h</span>
                    <span>40h</span>
                  </div>
                </div>
                <button
                  onClick={() => saveSection('availability')}
                  disabled={saving}
                  className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition disabled:opacity-50"
                >
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Availability'}
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <Clock className="mx-auto text-primary mb-2" size={24} />
                  <p className="text-2xl font-bold text-gray-900">{profile?.availability?.daily_hours || 0}h</p>
                  <p className="text-sm text-gray-500">Daily</p>
                </div>
                <div className="bg-gray-50 p-4 rounded-lg text-center">
                  <Calendar className="mx-auto text-primary mb-2" size={24} />
                  <p className="text-2xl font-bold text-gray-900">{profile?.availability?.weekly_hours || 0}h</p>
                  <p className="text-sm text-gray-500">Weekly</p>
                </div>
              </div>
            )}
          </motion.div>

          {/* Interests */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
            <SectionHeader title="Interested Categories" icon={Heart} section="interests" />
            
            {editMode.interests ? (
              <div>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {categoryOptions.map(cat => (
                    <button
                      key={cat}
                      onClick={() => toggleCategory(cat)}
                      className={`p-4 rounded-lg border text-sm font-medium transition flex items-center gap-2 ${
                        formData.interested_categories.includes(cat)
                          ? 'border-primary bg-primary/5 text-primary'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <Heart size={16} className={formData.interested_categories.includes(cat) ? 'fill-current' : ''} />
                      {cat}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => saveSection('interests')}
                  disabled={saving}
                  className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg font-medium hover:bg-primary-dark transition disabled:opacity-50"
                >
                  <Save size={16} /> {saving ? 'Saving...' : 'Save Interests'}
                </button>
              </div>
            ) : (
              <div>
                {profile?.interested_categories?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.interested_categories.map(cat => (
                      <span key={cat} className="px-3 py-1 bg-accent/10 text-accent text-sm font-medium rounded-full">
                        {cat}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-400 text-sm">No interests selected. Click Edit to choose categories.</p>
                )}
              </div>
            )}
          </motion.div>

          {/* Stats Summary */}
          <motion.div variants={itemVariants} className="bg-gradient-to-r from-primary to-purple-600 rounded-xl p-6 text-white">
            <h3 className="font-semibold text-lg mb-4">Profile Completion</h3>
            <div className="space-y-3">
              {[
                { label: 'Basic Info', done: !!profile?.name },
                { label: 'Skills', done: (profile?.skills?.length || 0) > 0 },
                { label: 'Availability', done: !!profile?.availability },
                { label: 'Interests', done: (profile?.interested_categories?.length || 0) > 0 },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${item.done ? 'bg-green-400' : 'bg-white/20'}`}>
                    {item.done && <Check size={12} className="text-white" />}
                  </div>
                  <span className={item.done ? 'opacity-100' : 'opacity-60'}>{item.label}</span>
                </div>
              ))}
            </div>
          </motion.div>

        </motion.div>
      </div>
    </div>
    </PageTransition>
  );
};

export default Profile;