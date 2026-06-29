import React, { useState } from 'react';
import Icon from '../components/Icon';

export default function Resources() {
  const [activeCategory, setActiveCategory] = useState('all');

  const resources = [
    {
      id: 1,
      category: 'training',
      title: 'Sustainable Farming Practices',
      description: 'Learn modern sustainable farming techniques to increase yield and reduce environmental impact.',
      type: 'Video Series',
      duration: '6 hours',
      level: 'Beginner',
      link: '#',
    },
    {
      id: 2,
      category: 'training',
      title: 'Soil Health Management',
      description: 'Master soil testing, composting, and nutrient management for optimal crop production.',
      type: 'Interactive Course',
      duration: '4 hours',
      level: 'Intermediate',
      link: '#',
    },
    {
      id: 3,
      category: 'guides',
      title: 'Crop Disease Identification Guide',
      description: 'PDF guide to identify and manage common crop diseases affecting Busia County farmers.',
      type: 'PDF Guide',
      duration: '45 pages',
      level: 'All Levels',
      link: '#',
    },
    {
      id: 4,
      category: 'guides',
      title: 'Weather-Based Farming Calendar',
      description: 'Seasonal farming calendar aligned with Busia County weather patterns and market cycles.',
      type: 'Calendar',
      duration: 'Annual',
      level: 'Beginner',
      link: '#',
    },
    {
      id: 5,
      category: 'tools',
      title: 'Crop Budget Calculator',
      description: 'Calculate production costs and expected returns for different crops in your region.',
      type: 'Interactive Tool',
      duration: 'Instant',
      level: 'All Levels',
      link: '#',
    },
    {
      id: 6,
      category: 'tools',
      title: 'Market Price Tracker',
      description: 'Real-time commodity price tracking across Busia County markets with historical trends.',
      type: 'Dashboard',
      duration: 'Real-time',
      level: 'All Levels',
      link: '#',
    },
    {
      id: 7,
      category: 'advisory',
      title: 'Monthly Agricultural Advisory',
      description: 'Expert recommendations and seasonal tips for optimal farming outcomes.',
      type: 'Newsletter',
      duration: 'Monthly',
      level: 'All Levels',
      link: '#',
    },
    {
      id: 8,
      category: 'advisory',
      title: 'Irrigation Best Practices',
      description: 'Efficient irrigation methods suited for Busia County farming conditions.',
      type: 'Technical Guide',
      duration: '2 hours',
      level: 'Intermediate',
      link: '#',
    },
  ];

  const categories = [
    { id: 'all', label: 'All Resources', count: resources.length },
    { id: 'training', label: 'Training', count: resources.filter(r => r.category === 'training').length },
    { id: 'guides', label: 'Guides', count: resources.filter(r => r.category === 'guides').length },
    { id: 'tools', label: 'Tools', count: resources.filter(r => r.category === 'tools').length },
    { id: 'advisory', label: 'Advisory', count: resources.filter(r => r.category === 'advisory').length },
  ];

  const filtered = activeCategory === 'all' 
    ? resources 
    : resources.filter(r => r.category === activeCategory);

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'training': return 'crop';
      case 'guides': return 'resources';
      case 'tools': return 'analytics';
      case 'advisory': return 'weather';
      default: return 'crop';
    }
  };

  const getCategoryColor = (category) => {
    switch(category) {
      case 'training': return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
      case 'guides': return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
      case 'tools': return { bg: 'bg-purple-50', text: 'text-purple-700', border: 'border-purple-200' };
      case 'advisory': return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' };
      default: return { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' };
    }
  };

  const getLevelBg = (level) => {
    switch(level) {
      case 'Beginner': return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Intermediate': return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Advanced': return 'bg-purple-50 text-purple-700 border-purple-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="border-b border-gray-100 pb-6">
        <h1 className="text-3xl font-bold text-slate-900">Agricultural Resources & Training</h1>
        <p className="text-slate-600 mt-2">Comprehensive learning materials, guides, and tools to improve your farming practices</p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-3">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
              activeCategory === cat.id
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {cat.label} <span className="ml-2 opacity-75">({cat.count})</span>
          </button>
        ))}
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((resource) => {
          const color = getCategoryColor(resource.category);
          const icon = getCategoryIcon(resource.category);
          
          return (
            <div key={resource.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 hover:shadow-lg transition-all overflow-hidden group">
              {/* Header */}
              <div className={`p-4 ${color.bg}`}>
                <div className="flex items-start justify-between">
                  <h3 className={`text-lg font-bold ${color.text}`}>{resource.title}</h3>
                  <div className={`p-2 rounded-lg bg-white`}>
                    <Icon name={icon} size={20} color="currentColor" className={color.text} />
                  </div>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <p className="text-slate-600 mb-4">{resource.description}</p>
                
                <div className="grid grid-cols-2 gap-3 mb-4">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-700">Type:</span>
                    <span className="text-slate-600">{resource.type}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-700">Duration:</span>
                    <span className="text-slate-600">{resource.duration}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${getLevelBg(resource.level)}`}>
                    {resource.level}
                  </span>
                  <button className="px-4 py-2 rounded-lg bg-emerald-50 text-emerald-700 font-semibold hover:bg-emerald-100 transition-colors border border-emerald-200">
                    Access Resource
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12">
          <Icon name="crop" size={48} color="#d1d5db" />
          <p className="text-slate-600 mt-4 font-medium">No resources found in this category</p>
        </div>
      )}
    </div>
  );
}
