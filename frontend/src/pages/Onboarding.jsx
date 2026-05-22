import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ChevronRight, ChevronLeft, Check, User, 
  Clock, Heart, Zap, Award, Save
} from 'lucide-react';
import api from '../api/api';
import { useUserStore } from '../store/userStore';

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

const Onboarding = () => {
  const navigate = useNavigate();
  const { setUser } = useUserStore();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [profileLoaded, setProfileLoaded] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    experience_level: 'Beginner',
    skills: [],
    availability: {
      type: 'daily',
      daily_hours: 2,
      weekly_hours: 10
    },
    interested_categories: []
  });

  // Load existing profile on mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('users/profile/');
        const data = res.data || {};
        
        setFormData(prev => ({
          ...prev,
          name: data.name || prev.name,
          experience_level: data.experience_level || prev.experience_level,
          skills: data.skills || prev.skills,
          interested_categories: data.interested_categories || prev.interested_categories,
          availability: data.availability || prev.availability
        }));
        setProfileLoaded(true);
      } catch (error) {
        console.warn('Could not load profile, starting fresh');
        setProfileLoaded(true);
      }
    };
    fetchProfile();
  }, []);

  const handleSkillToggle = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill)
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const handleCategoryToggle = (cat) => {
    setFormData(prev => ({
      ...prev,
      interested_categories: prev.interested_categories.includes(cat)
        ? prev.interested_categories.filter(c => c !== cat)
        : [...prev.interested_categories, cat]
    }));
  };

  const saveCurrentStep = async () => {
    setSaving(true);
    try {
      if (step === 1) {
        await api.put('users/profile/', {
          name: formData.name,
          experience_level: formData.experience_level
        });
      } else if (step === 2) {
        await api.put('users/skills/', { skills: formData.skills });
      } else if (step === 3) {
        await api.put('users/availability/', { availability: formData.availability });
      } else if (step === 4) {
        await api.put('users/interests/', { interested_categories: formData.interested_categories });
      }
    } catch (error) {
      console.warn(`Failed to save step ${step}:`, error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    await saveCurrentStep();
    if (step < 4) {
      setStep(step + 1);
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      // Save all data
      await api.put('users/profile/', {
        name: formData.name,
        experience_level: formData.experience_level
      });
      await api.put('users/skills/', { skills: formData.skills });
      await api.put('users/availability/', { availability: formData.availability });
      await api.put('users/interests/', { interested_categories: formData.interested_categories });

      // Refresh user in store
      const profileRes = await api.get('users/profile/');
      setUser(profileRes.data);

      navigate('/dashboard');
    } catch (error) {
      console.error('Onboarding error:', error);
      alert('Failed to save profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { num: 1, title: 'Basic Info', icon: User },
    { num: 2, title: 'Skills', icon: Zap },
    { num: 3, title: 'Availability', icon: Clock },
    { num: 4, title: 'Interests', icon: Heart },
  ];

  if (!profileLoaded) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-gray-500">Loading profile...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-4">
            {steps.map((s) => (
              <div key={s.num} className={`flex flex-col items-center ${step >= s.num ? 'text-primary' : 'text-gray-400'}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 transition-colors ${
                  step > s.num ? 'bg-green-500 text-white' : 
                  step === s.num ? 'bg-primary text-white' : 'bg-gray-200'
                }`}>
                  {step > s.num ? <Check size={20} /> : <s.icon size={20} />}
                </div>
                <span className="text-xs font-medium">{s.title}</span>
              </div>
            ))}
          </div>
          <div className="h-2 bg-gray-200 rounded-full">
            <motion.div 
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${(step / 4) * 100}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Step Content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white rounded-xl shadow-sm border border-gray-100 p-8"
          >
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-heading font-bold text-gray-900">Tell us about yourself</h2>
                  <p className="text-gray-500 mt-1">This helps us personalize your experience</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Your Name *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full border border-gray-200 rounded-lg p-3 outline-none focus:ring-2 focus:ring-primary"
                    placeholder="John Doe"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Experience Level</label>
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
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-heading font-bold text-gray-900">What skills do you have?</h2>
                  <p className="text-gray-500 mt-1">Select all that apply — we'll match you to relevant opportunities</p>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {skillOptions.map(skill => (
                    <button
                      key={skill}
                      onClick={() => handleSkillToggle(skill)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition ${
                        formData.skills.includes(skill)
                          ? 'bg-primary text-white shadow-md'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {skill}
                    </button>
                  ))}
                </div>
                
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-600">
                    <span className="font-medium">{formData.skills.length}</span> skills selected
                  </p>
                  {formData.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {formData.skills.map(s => (
                        <span key={s} className="text-xs bg-white px-2 py-1 rounded border text-gray-600">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-heading font-bold text-gray-900">How much time can you dedicate?</h2>
                  <p className="text-gray-500 mt-1">Be realistic — this helps us suggest the right opportunities</p>
                </div>
                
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
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-2xl font-heading font-bold text-gray-900">What are you interested in?</h2>
                  <p className="text-gray-500 mt-1">We'll personalize your feed based on these categories</p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  {categoryOptions.map(cat => (
                    <button
                      key={cat}
                      onClick={() => handleCategoryToggle(cat)}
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
                
                <div className="bg-primary/5 rounded-lg p-4 border border-primary/10">
                  <p className="text-sm text-primary font-medium">
                    You're almost done! Click "Complete Setup" to save your profile.
                  </p>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => {
              if (step > 1) setStep(step - 1);
              else navigate('/dashboard');
            }}
            className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-900 transition"
          >
            <ChevronLeft size={20} /> {step === 1 ? 'Dashboard' : 'Back'}
          </button>
          
          <div className="flex items-center gap-2">
            {saving && <span className="text-xs text-gray-400">Saving...</span>}
            {step < 4 ? (
              <button
                onClick={handleNext}
                disabled={step === 1 && !formData.name.trim()}
                className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition disabled:opacity-50"
              >
                Next <ChevronRight size={20} />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
              >
                {loading ? 'Saving...' : 'Complete Setup'} <Check size={20} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;