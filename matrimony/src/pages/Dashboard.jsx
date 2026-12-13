import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../utils/api';

export default function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matches, setMatches] = useState([]);
  const [visitors, setVisitors] = useState([]);
  const [interestsReceived, setInterestsReceived] = useState([]);
  const [interestsSent, setInterestsSent] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);

  const [activeTab, setActiveTab] = useState('matches');
  const [showPreferences, setShowPreferences] = useState(false);
  // Live quick-filters applied on top of the suggested matches list.
  // Suggested matches (default sort) stay pinned at the top; changing any
  // filter re-ranks the results so it behaves as a single unified
  // "matches + browse" page rather than two separate destinations.
  const [quickFilters, setQuickFilters] = useState({
    community: '',
    city: '',
    education: '',
    ageFrom: '',
    ageTo: '',
  });
  const [preferences, setPreferences] = useState({
    ageFrom: 22,
    ageTo: 35,
    heightFrom: '5\'0"',
    heightTo: '6\'5"',
    communities: [],
    education: [],
    profession: '',
    city: '',
    country: 'India',
    maritalStatus: 'never_married',
    manglik: 'any',
    diet: 'any',
  });

  // Search tab state
  const [searchFilters, setSearchFilters] = useState({
    community: '',
    city: '',
    education: '',
    profession: '',
    diet: '',
    drink: '',
    astrology: '',
    ageFrom: '',
    ageTo: '',
    heightFrom: '',
    heightTo: '',
  });
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [filterOptions, setFilterOptions] = useState({
    educations: [],
    cities: [],
    communities: [],
    professions: [],
    diets: [],
    drinks: [],
    astrologies: [],
  });

  useEffect(() => {
    const fetchDashboardData = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        // Fetch current user
        const userRes = await axios.get(`${API_URL}/me/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setUser(userRes.data);

        // Fetch matches (users matching current user's preferences)
        const matchesRes = await axios.get(`${API_URL}/users/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setMatches(matchesRes.data);

        // Fetch visitor history (profile views received)
        const visitorsRes = await axios.get(`${API_URL}/visitors/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setVisitors(visitorsRes.data);

        // Fetch interests received (profile views received)
        const interestsReceivedRes = await axios.get(`${API_URL}/visitors/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setInterestsReceived(interestsReceivedRes.data);

        // Fetch interests sent (shortlist activity)
        const interestsSentRes = await axios.get(`${API_URL}/me/shortlists/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setInterestsSent(interestsSentRes.data);

        // Fetch shortlisted users
        const shortlistedRes = await axios.get(`${API_URL}/me/shortlists/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setShortlisted(shortlistedRes.data);

        // Fetch filter options for Search tab
        const filtersRes = await axios.get(`${API_URL}/search/filters/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setFilterOptions(filtersRes.data);

        setLoading(false);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"/>
    </div>
  );

  const handleExpressInterest = async (userId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(
        `${API_URL}/users/${userId}/shortlist/`,
        {},
        { headers: { Authorization: `Token ${token}` } }
      );
      if (res.data.status === 'added') {
        alert('Interest expressed successfully!');
      } else {
        alert('Interest withdrawn.');
      }
      // Refresh shortlisted / interests-sent lists
      const shortlistedRes = await axios.get(`${API_URL}/me/shortlists/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setShortlisted(shortlistedRes.data);
      setInterestsSent(shortlistedRes.data);
    } catch (err) {
      console.error('Failed to express interest', err);
      alert('Could not express interest. Please try again.');
    }
  };

  const handleQuickFilterChange = (key, value) => {
    setQuickFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleSearch = async () => {
    const token = localStorage.getItem('token');
    setSearchLoading(true);
    try {
      // Build query params from search filters
      const params = new URLSearchParams();
      Object.entries(searchFilters).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          params.append(key, value);
        }
      });
      
      const res = await axios.get(`${API_URL}/users/?${params.toString()}`, {
        headers: { Authorization: `Token ${token}` }
      });
      setSearchResults(res.data);
    } catch (err) {
      console.error('Search failed', err);
      alert('Search failed. Please try again.');
    } finally {
      setSearchLoading(false);
    }
  };

  const clearSearchFilters = () => {
    setSearchFilters({
      community: '',
      city: '',
      education: '',
      profession: '',
      diet: '',
      drink: '',
      astrology: '',
      ageFrom: '',
      ageTo: '',
      heightFrom: '',
      heightTo: '',
    });
    setSearchResults([]);
  };

  // Suggested matches are shown by default. When any quick-filter is active,
  // the list is narrowed accordingly — the pinned "top" suggestions that still
  // match are kept, the rest are re-ranked below.
  const filteredMatches = matches.filter((match) => {
    if (quickFilters.community && !match.cast?.toLowerCase().includes(quickFilters.community.toLowerCase())) {
      return false;
    }
    if (quickFilters.city && !match.location?.toLowerCase().includes(quickFilters.city.toLowerCase())) {
      return false;
    }
    if (quickFilters.education && !match.education?.toLowerCase().includes(quickFilters.education.toLowerCase())) {
      return false;
    }
    if (quickFilters.ageFrom && match.age && match.age < Number(quickFilters.ageFrom)) {
      return false;
    }
    if (quickFilters.ageTo && match.age && match.age > Number(quickFilters.ageTo)) {
      return false;
    }
    return true;
  });

  const hasActiveQuickFilters = Object.values(quickFilters).some((v) => v !== '');

  const clearQuickFilters = () => {
    setQuickFilters({ community: '', city: '', education: '', ageFrom: '', ageTo: '' });
  };

  const handlePreferenceChange = (key, value) => {
    setPreferences({ ...preferences, [key]: value });
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    try {
      // Map UI preference fields to backend pref_* fields
      const payload = {
        pref_age_min: preferences.ageFrom,
        pref_age_max: preferences.ageTo,
        pref_location: preferences.city || 'Any',
        pref_cast: preferences.communities.length > 0 ? preferences.communities.join(', ') : 'Any',
      };
      // preferences (text) is also a backend field
      if (preferences.profession) payload.profession = preferences.profession;
      if (preferences.city) payload.location = preferences.city;
      if (preferences.maritalStatus) payload.marital_status = preferences.maritalStatus;
      if (preferences.manglik) payload.manglik = preferences.manglik;
      if (preferences.diet) payload.diet = preferences.diet;

      await axios.patch(`${API_URL}/me/`, payload, {
        headers: { Authorization: `Token ${token}` }
      });
      alert("Preferences updated successfully!");
      // Refresh user data to reflect new preferences
      const userRes = await axios.get(`${API_URL}/me/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setUser(userRes.data);
      setShowPreferences(false);
    } catch (err) {
      console.error("Failed to save preferences", err);
      alert("Failed to save preferences.");
    }
  };

  const communities = [
    'Iyer Brahmin', 'Iyengar Brahmin', 'Madhwa Brahmin', 'Smartha Brahmin',
    'Niyogi Brahmin', 'Havyaka Brahmin', 'Namboodiri Brahmin',
    'Vaishnav - Pushtimarg', 'Vaishnav - Ramanuja', 'Vaishnav - Gaudiya'
  ];

  const educationOptions = [
    'High School', 'Diploma', 'Bachelor\'s', 'Master\'s', 'PhD', 'CA/CS', 'MBBS', 'Other'
  ];

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="space-y-8">
      {/* Welcome Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-6 bg-white rounded-2xl shadow-sm border border-border">
        <div>
          <h1 className="text-2xl lg:text-3xl font-serif font-bold text-primary">Welcome back, {user?.first_name || 'User'}! 🙏</h1>
          <p className="text-text/60 mt-1">You have {matches.length} new matches and {interestsReceived.length} interests received this week</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowPreferences(true)}
            className="px-5 py-2.5 rounded-lg border-2 border-primary text-primary font-medium hover:bg-primary/5 transition-all"
          >
            ⚙️ Preferences
          </button>
          <Link
            to="/profile"
            className="px-5 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark transition-all"
          >
            📝 Edit Profile
          </Link>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Main Content Area */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs */}
          <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
            <div className="flex border-b border-border">
              {[
                { id: 'matches', label: 'Matches', count: matches.length },
                { id: 'search', label: 'Search', count: null },
                { id: 'visitors', label: 'Visitors', count: visitors.length },
                { id: 'received', label: 'Interests Received', count: interestsReceived.length },
                { id: 'sent', label: 'Interests Sent', count: interestsSent.length },
                { id: 'shortlist', label: 'Shortlist', count: shortlisted.length },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-4 px-4 text-center text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'text-primary border-b-2 border-primary bg-primary/5'
                      : 'text-text/60 hover:text-text hover:bg-cream'
                  }`}
                >
                  {tab.label} {tab.count !== null && (
                    <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-primary/10 text-primary">{tab.count}</span>
                  )}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-4 lg:p-6">
              {activeTab === 'matches' && (
                <div className="space-y-4">
                  {/* Suggested matches header */}
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif font-bold text-primary">
                      {hasActiveQuickFilters ? 'Filtered Results' : 'Suggested Matches'}
                    </h3>
                    <span className="text-text/60 text-sm">{filteredMatches.length} profile{filteredMatches.length !== 1 ? 's' : ''}</span>
                  </div>

                  {/* Live quick-filter bar — updates the matches list in place.
                      Suggested matches stay pinned at the top; changing a filter
                      re-ranks rather than jumping to a separate browse page. */}
                  <div className="flex flex-wrap gap-3 p-3 bg-cream rounded-xl border border-border">
                    <select
                      value={quickFilters.community}
                      onChange={(e) => handleQuickFilterChange('community', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">All Communities</option>
                      {communities.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <input
                      type="text"
                      placeholder="City"
                      value={quickFilters.city}
                      onChange={(e) => handleQuickFilterChange('city', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                    <select
                      value={quickFilters.education}
                      onChange={(e) => handleQuickFilterChange('education', e.target.value)}
                      className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      <option value="">All Education</option>
                      {educationOptions.map((ed) => <option key={ed} value={ed}>{ed}</option>)}
                    </select>
                    <input
                      type="number"
                      placeholder="Min Age"
                      min="18"
                      value={quickFilters.ageFrom}
                      onChange={(e) => handleQuickFilterChange('ageFrom', e.target.value)}
                      className="w-20 px-3 py-2 rounded-lg border border-border bg-white text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                    <input
                      type="number"
                      placeholder="Max Age"
                      min="18"
                      value={quickFilters.ageTo}
                      onChange={(e) => handleQuickFilterChange('ageTo', e.target.value)}
                      className="w-20 px-3 py-2 rounded-lg border border-border bg-white text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                    />
                    {hasActiveQuickFilters && (
                      <button
                        onClick={clearQuickFilters}
                        className="px-3 py-2 rounded-lg text-sm font-medium border-2 border-red-200 text-red-600 hover:bg-red-50 transition-all"
                      >
                        ✕ Clear
                      </button>
                    )}
                  </div>

                  {/* Results grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredMatches.length === 0 ? (
                    <div className="col-span-2 text-center py-12 text-text/60">
                      <p className="text-lg font-medium">{matches.length === 0 ? 'No matches found' : 'No matches for your filters'}</p>
                      <p className="text-sm mt-1">{matches.length === 0 ? 'Update your preferences to see more matches' : 'Try clearing or adjusting your filters'}</p>
                    </div>
                  ) : (
                    filteredMatches.map((match) => (
                      <div
                        key={match.id}
                        className="bg-cream rounded-xl p-4 border border-border hover:shadow-lg transition-all relative group"
                      >
                        <div className="flex gap-4">
                          <img
                            src={match.profile_picture || 'https://via.placeholder.com/80x80?text=No+Photo'}
                            alt={match.full_name}
                            className="w-20 h-20 rounded-lg object-cover"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <h3 className="font-semibold text-primary truncate">{match.full_name}</h3>
                            </div>
                            <p className="text-text/60 text-sm mt-1">{match.age ? `${match.age} yrs` : ''} {match.height ? `• ${match.height}` : ''} {match.cast ? `• ${match.cast}` : ''}</p>
                            <p className="text-text/50 text-sm mt-1">{match.education} {match.profession ? `• ${match.profession}` : ''}</p>
                            <p className="text-text/50 text-sm mt-1">📍 {match.location || 'Location not specified'}</p>
                            <div className="flex gap-2 mt-3">
                              <button 
                                onClick={() => navigate(`/member/${match.id}`)}
                                className="flex-1 py-2 px-3 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-all"
                              >
                                View Profile
                              </button>
                              <button 
                                onClick={() => handleExpressInterest(match.id)}
                                className="flex-1 py-2 px-3 rounded-lg border-2 border-primary text-primary text-sm font-medium hover:bg-primary/5 transition-all"
                              >
                                Express Interest
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                  </div>
                </div>
              )}

              {activeTab === 'visitors' && (
                <div className="space-y-3">
                  {visitors.length === 0 ? (
                    <div className="text-center py-12 text-text/60">
                      <p className="text-lg font-medium">No visitors yet</p>
                      <p className="text-sm mt-1">When someone views your profile, they'll appear here</p>
                    </div>
                  ) : (
                    visitors.map((visitor) => (
                      <div
                        key={visitor.id}
                        className="flex items-center gap-4 p-4 bg-cream rounded-xl border border-border hover:shadow-md transition-all"
                      >
                        <img
                          src={visitor.visitor_details?.profile_picture || 'https://via.placeholder.com/56x56?text=No+Photo'}
                          alt={visitor.visitor_details?.full_name}
                          className="w-14 h-14 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-primary">{visitor.visitor_details?.full_name}</h4>
                          <p className="text-text/60 text-sm">{visitor.visitor_details?.age ? `${visitor.visitor_details.age} yrs` : ''} • 📍 {visitor.visitor_details?.location || 'Location not specified'}</p>
                        </div>
                        <span className="text-text/50 text-sm whitespace-nowrap">{formatTimeAgo(visitor.timestamp)}</span>
                        <button 
                          onClick={() => navigate(`/member/${visitor.visitor_details?.id}`)}
                          className="px-4 py-2 rounded-lg border-2 border-primary text-primary text-sm font-medium hover:bg-primary/5 transition-all"
                        >
                          View Profile
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'received' && (
                <div className="space-y-3">
                  {interestsReceived.length === 0 ? (
                    <div className="text-center py-12 text-text/60">
                      <p className="text-lg font-medium">No interests received yet</p>
                      <p className="text-sm mt-1">When someone expresses interest in your profile, they'll appear here</p>
                    </div>
                  ) : (
                    interestsReceived.map((interest) => (
                      <div
                        key={interest.id}
                        className="flex items-center gap-4 p-4 bg-green-50 rounded-xl border border-green-100"
                      >
                        <img
                          src={interest.visitor_details?.profile_picture || 'https://via.placeholder.com/56x56?text=No+Photo'}
                          alt={interest.visitor_details?.full_name}
                          className="w-14 h-14 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-primary">{interest.visitor_details?.full_name}</h4>
                          <p className="text-text/60 text-sm">{interest.visitor_details?.age ? `${interest.visitor_details.age} yrs` : ''} • 📍 {interest.visitor_details?.location || 'Location not specified'}</p>
                        </div>
                        <span className="text-green-700 text-sm font-medium">{formatTimeAgo(interest.timestamp)}</span>
                        <div className="flex gap-2">
                          <button className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-all">
                            Accept
                          </button>
                          <button className="px-4 py-2 rounded-lg border-2 border-gray-300 text-gray-600 text-sm font-medium hover:bg-gray-50 transition-all">
                            Decline
                          </button>
                          <button 
                            onClick={() => navigate(`/member/${interest.visitor_details?.id}`)}
                            className="px-4 py-2 rounded-lg border-2 border-primary text-primary text-sm font-medium hover:bg-primary/5 transition-all"
                          >
                            View Profile
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'sent' && (
                <div className="space-y-3">
                  {interestsSent.length === 0 ? (
                    <div className="text-center py-12 text-text/60">
                      <p className="text-lg font-medium">No interests sent yet</p>
                      <p className="text-sm mt-1">When you express interest in someone, they'll appear here</p>
                    </div>
                  ) : (
                    interestsSent.map((interest) => (
                      <div
                        key={interest.id}
                        className="flex items-center gap-4 p-4 bg-cream rounded-xl border border-border"
                      >
                        <img
                          src={interest.profile_picture || 'https://via.placeholder.com/56x56?text=No+Photo'}
                          alt={interest.full_name}
                          className="w-14 h-14 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-primary">{interest.full_name}</h4>
                          <p className="text-text/60 text-sm">{interest.age ? `${interest.age} yrs` : ''} • 📍 {interest.location || 'Location not specified'}</p>
                        </div>
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-gold/20 text-gold-dark">
                          Sent
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'shortlist' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {shortlisted.length === 0 ? (
                    <div className="col-span-2 text-center py-12 text-text/60">
                      <p className="text-lg font-medium">No shortlisted profiles yet</p>
                      <p className="text-sm mt-1">Profiles you shortlist will appear here</p>
                    </div>
                  ) : (
                    shortlisted.map((profile) => (
                      <div
                        key={profile.id}
                        className="flex items-center gap-4 p-4 bg-cream rounded-xl border border-border hover:shadow-md transition-all"
                      >
                        <img
                          src={profile.profile_picture || 'https://via.placeholder.com/64x64?text=No+Photo'}
                          alt={profile.full_name}
                          className="w-16 h-16 rounded-lg object-cover"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-primary">{profile.full_name}</h4>
                          <p className="text-text/60 text-sm">📍 {profile.location || 'Location not specified'}</p>
                        </div>
                        <button 
                          onClick={() => navigate(`/member/${profile.id}`)}
                          className="px-4 py-2 rounded-lg border-2 border-primary text-primary text-sm font-medium hover:bg-primary/5 transition-all"
                        >
                          View Profile
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'search' && (
                <div className="space-y-6">
                  {/* Search Filters Panel */}
                  <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
                    <h3 className="font-serif font-bold text-primary mb-4">Advanced Search</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Community</label>
                        <select
                          value={searchFilters.community}
                          onChange={(e) => setSearchFilters({ ...searchFilters, community: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">All Communities</option>
                          {filterOptions.communities?.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">City</label>
                        <select
                          value={searchFilters.city}
                          onChange={(e) => setSearchFilters({ ...searchFilters, city: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">All Cities</option>
                          {filterOptions.cities?.map((c) => <option key={c} value={c}>{c}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Education</label>
                        <select
                          value={searchFilters.education}
                          onChange={(e) => setSearchFilters({ ...searchFilters, education: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">All Education</option>
                          {filterOptions.educations?.map((e) => <option key={e} value={e}>{e}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Profession</label>
                        <select
                          value={searchFilters.profession}
                          onChange={(e) => setSearchFilters({ ...searchFilters, profession: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">All Professions</option>
                          {filterOptions.professions?.map((p) => <option key={p} value={p}>{p}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Diet</label>
                        <select
                          value={searchFilters.diet}
                          onChange={(e) => setSearchFilters({ ...searchFilters, diet: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">Any Diet</option>
                          {filterOptions.diets?.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Drink</label>
                        <select
                          value={searchFilters.drink}
                          onChange={(e) => setSearchFilters({ ...searchFilters, drink: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">Any</option>
                          {filterOptions.drinks?.map((d) => <option key={d} value={d}>{d}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Astrology</label>
                        <select
                          value={searchFilters.astrology}
                          onChange={(e) => setSearchFilters({ ...searchFilters, astrology: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        >
                          <option value="">Any</option>
                          {filterOptions.astrologies?.map((a) => <option key={a} value={a}>{a}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Min Age</label>
                        <input
                          type="number"
                          placeholder="18"
                          min="18"
                          max="100"
                          value={searchFilters.ageFrom}
                          onChange={(e) => setSearchFilters({ ...searchFilters, ageFrom: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Max Age</label>
                        <input
                          type="number"
                          placeholder="40"
                          min="18"
                          max="100"
                          value={searchFilters.ageTo}
                          onChange={(e) => setSearchFilters({ ...searchFilters, ageTo: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Min Height</label>
                        <input
                          type="text"
                          placeholder="5'0"
                          value={searchFilters.heightFrom}
                          onChange={(e) => setSearchFilters({ ...searchFilters, heightFrom: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-text mb-2">Max Height</label>
                        <input
                          type="text"
                          placeholder="6'5"
                          value={searchFilters.heightTo}
                          onChange={(e) => setSearchFilters({ ...searchFilters, heightTo: e.target.value })}
                          className="w-full px-3 py-2 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={handleSearch}
                        disabled={searchLoading}
                        className="px-6 py-2.5 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark transition-all disabled:opacity-50"
                      >
                        {searchLoading ? 'Searching...' : '🔍 Search'}
                      </button>
                      <button
                        onClick={clearSearchFilters}
                        className="px-6 py-2.5 rounded-lg border-2 border-primary text-primary font-medium hover:bg-primary/5 transition-all"
                      >
                        ✕ Clear Filters
                      </button>
                    </div>
                  </div>

                  {/* Search Results */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-serif font-bold text-primary">Search Results</h3>
                      <span className="text-text/60 text-sm">{searchResults.length} profile{searchResults.length !== 1 ? 's' : ''} found</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {searchResults.length === 0 && !searchLoading ? (
                        <div className="col-span-2 text-center py-12 text-text/60">
                          <p className="text-lg font-medium">No profiles found</p>
                          <p className="text-sm mt-1">Try adjusting your search filters</p>
                        </div>
                      ) : (
                        searchResults.map((match) => (
                          <div
                            key={match.id}
                            className="bg-cream rounded-xl p-4 border border-border hover:shadow-lg transition-all relative group"
                          >
                            <div className="flex gap-4">
                              <img
                                src={match.profile_picture || 'https://via.placeholder.com/80x80?text=No+Photo'}
                                alt={match.full_name}
                                className="w-20 h-20 rounded-lg object-cover"
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h3 className="font-semibold text-primary truncate">{match.full_name}</h3>
                                </div>
                                <p className="text-text/60 text-sm mt-1">{match.age ? `${match.age} yrs` : ''} {match.height ? `• ${match.height}` : ''} {match.cast ? `• ${match.cast}` : ''}</p>
                                <p className="text-text/50 text-sm mt-1">{match.education} {match.profession ? `• ${match.profession}` : ''}</p>
                                <p className="text-text/50 text-sm mt-1">📍 {match.location || 'Location not specified'}</p>
                                <div className="flex gap-2 mt-3">
                                  <button 
                                    onClick={() => navigate(`/member/${match.id}`)}
                                    className="flex-1 py-2 px-3 rounded-lg bg-primary text-white text-sm font-medium hover:bg-primary-dark transition-all"
                                  >
                                    View Profile
                                  </button>
                                  <button 
                                    onClick={() => handleExpressInterest(match.id)}
                                    className="flex-1 py-2 px-3 rounded-lg border-2 border-primary text-primary text-sm font-medium hover:bg-primary/5 transition-all"
                                  >
                                    Express Interest
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                    {searchLoading && (
                      <div className="col-span-2 text-center py-8">
                        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                        <p className="text-text/60 mt-2">Searching...</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-4 space-y-6">
          {/* Profile Completion */}
          <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
            <h3 className="font-serif font-bold text-primary mb-4">Profile Completion</h3>
            <div className="mb-4">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-text/60">Completion</span>
                <span className="font-semibold text-primary">85%</span>
              </div>
              <div className="h-2 bg-cream rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-primary to-gold rounded-full" style={{ width: '85%' }} />
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-green-600">✅ Basic Info Complete</div>
              <div className="flex items-center gap-2 text-green-600">✅ Photos Uploaded (3/5)</div>
              <div className="flex items-center gap-2 text-green-600">✅ Education & Career</div>
              <div className="flex items-center gap-2 text-green-600">✅ Family Details</div>
              <div className="flex items-center gap-2 text-gold">⏳ Partner Preferences</div>
              <div className="flex items-center gap-2 text-gray-400">⭕ Horoscope Details</div>
              <div className="flex items-center gap-2 text-gray-400">⭕ ID Verification</div>
            </div>
            <button className="w-full mt-4 py-2.5 rounded-lg border-2 border-primary text-primary font-medium hover:bg-primary/5 transition-all">
              Complete Profile
            </button>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-2xl shadow-sm border border-border p-6">
            <h3 className="font-serif font-bold text-primary mb-4">Your Activity</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-cream rounded-xl">
                <div className="text-2xl font-bold text-primary">{visitors.length}</div>
                <div className="text-text/60 text-sm">Profile Views</div>
              </div>
              <div className="text-center p-3 bg-cream rounded-xl">
                <div className="text-2xl font-bold text-primary">{interestsReceived.length}</div>
                <div className="text-text/60 text-sm">Interests Received</div>
              </div>
              <div className="text-center p-3 bg-cream rounded-xl">
                <div className="text-2xl font-bold text-primary">{interestsSent.length}</div>
                <div className="text-text/60 text-sm">Interests Sent</div>
              </div>
              <div className="text-center p-3 bg-cream rounded-xl">
                <div className="text-2xl font-bold text-primary">{shortlisted.length}</div>
                <div className="text-text/60 text-sm">Shortlisted</div>
              </div>
            </div>
          </div>

          {/* Membership Status */}
          <div className="bg-gradient-to-br from-primary to-primary-dark rounded-2xl p-6 text-white">
            <h3 className="font-serif font-bold text-xl mb-2">💎 Premium Member</h3>
            <p className="text-primary-light mb-4">Your membership is active until <strong>March 15, 2025</strong></p>
            <div className="space-y-2 text-sm text-primary-light">
              <div className="flex justify-between"><span>Unlimited Profile Views</span><span>✅</span></div>
              <div className="flex justify-between"><span>Unlimited Interests</span><span>✅</span></div>
              <div className="flex justify-between"><span>Contact Details Access</span><span>✅</span></div>
              <div className="flex justify-between"><span>Priority Support</span><span>✅</span></div>
            </div>
            <button className="w-full mt-4 py-2.5 rounded-lg bg-gold text-primary font-semibold hover:bg-gold-dark transition-all">
              Renew Membership
            </button>
          </div>
        </div>
      </div>

      {/* Preferences Modal */}
      {showPreferences && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-border p-4 lg:p-6 flex items-center justify-between">
              <h2 className="text-2xl font-serif font-bold text-primary">Partner Preferences</h2>
              <button
                onClick={() => setShowPreferences(false)}
                className="text-text/50 hover:text-text text-2xl leading-none"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSavePreferences} className="p-4 lg:p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Age From</label>
                  <select
                    value={preferences.ageFrom}
                    onChange={(e) => handlePreferenceChange('ageFrom', parseInt(e.target.value))}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {Array.from({ length: 30 }, (_, i) => 18 + i).map((age) => (
                      <option key={age} value={age}>{age}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Age To</label>
                  <select
                    value={preferences.ageTo}
                    onChange={(e) => handlePreferenceChange('ageTo', parseInt(e.target.value))}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {Array.from({ length: 30 }, (_, i) => 18 + i).map((age) => (
                      <option key={age} value={age}>{age}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Height From</label>
                  <select
                    value={preferences.heightFrom}
                    onChange={(e) => handlePreferenceChange('heightFrom', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {['4\'6"', '4\'8"', '4\'10"', '5\'0"', '5\'2"', '5\'4"', '5\'6"', '5\'8"', '5\'10"', '6\'0"', '6\'2"', '6\'4"'].map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Height To</label>
                  <select
                    value={preferences.heightTo}
                    onChange={(e) => handlePreferenceChange('heightTo', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    {['4\'6"', '4\'8"', '4\'10"', '5\'0"', '5\'2"', '5\'4"', '5\'6"', '5\'8"', '5\'10"', '6\'0"', '6\'2"', '6\'4"', '6\'6"'].map((h) => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Preferred Communities</label>
                <div className="flex flex-wrap gap-2">
                  {communities.map((community) => (
                    <label key={community} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-cream hover:border-primary/50 transition-all cursor-pointer">
                      <input
                        type="checkbox"
                        value={community}
                        checked={preferences.communities.includes(community)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handlePreferenceChange('communities', [...preferences.communities, community]);
                          } else {
                            handlePreferenceChange('communities', preferences.communities.filter(c => c !== community));
                          }
                        }}
                        className="text-primary focus:ring-primary"
                      />
                      <span className="text-sm">{community}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Education</label>
                <div className="flex flex-wrap gap-2">
                  {educationOptions.map((edu) => (
                    <label key={edu} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-border bg-cream hover:border-primary/50 transition-all cursor-pointer">
                      <input
                        type="checkbox"
                        value={edu}
                        checked={preferences.education.includes(edu)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handlePreferenceChange('education', [...preferences.education, edu]);
                          } else {
                            handlePreferenceChange('education', preferences.education.filter(e => e !== edu));
                          }
                        }}
                        className="text-primary focus:ring-primary"
                      />
                      <span className="text-sm">{edu}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Profession</label>
                  <input
                    type="text"
                    value={preferences.profession}
                    onChange={(e) => handlePreferenceChange('profession', e.target.value)}
                    placeholder="e.g., Software Engineer, Doctor"
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">City</label>
                  <input
                    type="text"
                    value={preferences.city}
                    onChange={(e) => handlePreferenceChange('city', e.target.value)}
                    placeholder="Preferred city"
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Marital Status</label>
                  <select
                    value={preferences.maritalStatus}
                    onChange={(e) => handlePreferenceChange('maritalStatus', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="never_married">Never Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                    <option value="any">Any</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Manglik</label>
                  <select
                    value={preferences.manglik}
                    onChange={(e) => handlePreferenceChange('manglik', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="any">Any</option>
                    <option value="yes">Yes</option>
                    <option value="no">No</option>
                    <option value="partial">Partial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Diet</label>
                  <select
                    value={preferences.diet}
                    onChange={(e) => handlePreferenceChange('diet', e.target.value)}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="any">Any</option>
                    <option value="vegetarian">Vegetarian</option>
                    <option value="eggetarian">Eggetarian</option>
                    <option value="non_vegetarian">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-border">
                <button
                  type="button"
                  onClick={() => setShowPreferences(false)}
                  className="flex-1 py-3 rounded-lg border-2 border-border text-text font-medium hover:bg-cream transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-lg bg-primary text-white font-medium hover:bg-primary-dark transition-all"
                >
                  Save Preferences
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}