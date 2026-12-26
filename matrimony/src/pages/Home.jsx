import React, { useState, useEffect } from 'react';
import { API_URL } from '../utils/api';
import { Link } from 'react-router-dom';

export default function Home() {
  const [communities, setCommunities] = useState([]);
  const [stats, setStats] = useState({});
  const [successStories, setSuccessStories] = useState([]);
  const [searchForm, setSearchForm] = useState({
    gender: '',
    ageFrom: '',
    ageTo: '',
    community: '',
    city: '',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch communities (public endpoint)
      const commRes = await fetch(`${API_URL}/communities/`);
      if (commRes.ok) {
        const data = await commRes.json();
        setCommunities(data);
      }
      
      // Fetch stats (public endpoint)
      const statsRes = await fetch(`${API_URL}/stats/`);
      if (statsRes.ok) {
        const data = await statsRes.json();
        setStats(data);
      }
      
      // Fetch success stories (public endpoint)
      const storiesRes = await fetch(`${API_URL}/success-stories/`);
      if (storiesRes.ok) {
        const data = await storiesRes.json();
        setSuccessStories(data);
      }
    } catch (err) {
      console.error('Error fetching home data:', err);
    } finally {
      setLoading(false);
    }
  };

  // Use API data if available, fallback to empty arrays
  const communitiesData = communities.length > 0 ? communities : [];

  const features = [
    {
      icon: '🔍',
      title: 'Advanced Search',
      description: 'Find your perfect match with detailed filters for community, gotra, education, profession, and family values.',
    },
    {
      icon: '🛡️',
      title: 'Verified Profiles',
      description: 'Every profile undergoes thorough verification including ID proof, photo verification, and family background checks.',
    },
    {
      icon: '👨‍👩‍👧‍👦',
      title: 'Family Involvement',
      description: 'Designed for traditional families - parents and elders can create and manage profiles on behalf of their children.',
    },
    {
      icon: '💬',
      title: 'Secure Communication',
      description: 'Express interest, chat securely, and share contact details only when both families are comfortable.',
    },
    {
      icon: '📱',
      title: 'Mobile Friendly',
      description: 'Access your matches anytime, anywhere with our responsive design that works beautifully on all devices.',
    },
    {
      icon: '🙏',
      title: 'Traditional Values',
      description: 'Built on 51 years of Brahman Seva Samaj trust - respecting Vedic traditions and family values.',
    },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(searchForm).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    window.location.href = `/dashboard?${params.toString()}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-16 lg:space-y-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-cream to-white py-16 lg:py-24">
        <div className="absolute inset-0 ornament-pattern opacity-5" aria-hidden="true" />
        <div className="relative container">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gold/10 text-gold-dark text-sm font-medium mb-6">
              <span className="text-lg">🕉️</span>
              <span>Celebrating 51 Years of Sacred Unions</span>
            </div>
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-serif font-bold text-primary mb-6 leading-tight">
              Brahman Seva Samaj <br />
              <span className="text-gold">Matrimony</span>
            </h1>
            <p className="text-lg lg:text-xl text-text/80 mb-8 max-w-2xl mx-auto leading-relaxed">
              Trusted by generations of Brahmin & Vaishnav families since 1974. 
              Find your life partner with confidence through our verified, community-focused platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                to="/register"
                className="w-full sm:w-auto px-8 py-4 rounded-lg bg-primary text-white font-semibold text-lg hover:bg-primary-dark transition-all shadow-lg hover:shadow-xl"
              >
                Register
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 rounded-lg border-2 border-primary text-primary font-semibold text-lg hover:bg-primary/5 transition-all"
              >
                Login
              </Link>
              <Link
                to="/dashboard"
                className="w-full sm:w-auto px-8 py-4 rounded-lg border-2 border-primary text-primary font-semibold text-lg hover:bg-primary/5 transition-all"
              >
                Search Profiles
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="py-12 bg-primary text-white">
        <div className="container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center border-r border-primary-light">
              <div className="text-3xl lg:text-4xl font-serif font-bold mb-2">{stats.total_profiles || 0}</div>
              <div className="text-primary-light text-sm lg:text-base">Verified Profiles</div>
            </div>
            <div className="text-center border-r border-primary-light">
              <div className="text-3xl lg:text-4xl font-serif font-bold mb-2">{stats.male_profiles || 0}</div>
              <div className="text-primary-light text-sm lg:text-base">Grooms</div>
            </div>
            <div className="text-center border-r border-primary-light">
              <div className="text-3xl lg:text-4xl font-serif font-bold mb-2">{stats.female_profiles || 0}</div>
              <div className="text-primary-light text-sm lg:text-base">Brides</div>
            </div>
            <div className="text-center">
              <div className="text-3xl lg:text-4xl font-serif font-bold mb-2">{stats.years_of_service || 51}</div>
              <div className="text-primary-light text-sm lg:text-base">Years of Service</div>
            </div>
          </div>
        </div>
      </section>

      {/* Search Section */}
      <section className="py-16 lg:py-20">
        <div className="container">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl lg:text-4xl font-serif font-bold text-primary mb-4">
                Find Your Perfect Match
              </h2>
              <p className="text-text/70">
                Search through verified profiles from Brahmin & Vaishnav communities
              </p>
            </div>
            <form onSubmit={handleSearchSubmit} className="bg-white rounded-2xl shadow-xl p-6 lg:p-8 border border-border">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
                <div>
                  <label htmlFor="gender" className="block text-sm font-medium text-text mb-2">
                    I am a
                  </label>
                  <select
                    id="gender"
                    value={searchForm.gender}
                    onChange={(e) => setSearchForm({ ...searchForm, gender: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  >
                    <option value="">Select Gender</option>
                    <option value="male">Male (Bridegroom)</option>
                    <option value="female">Female (Bride)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="ageFrom" className="block text-sm font-medium text-text mb-2">
                    Age From
                  </label>
                  <select
                    id="ageFrom"
                    value={searchForm.ageFrom}
                    onChange={(e) => setSearchForm({ ...searchForm, ageFrom: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  >
                    <option value="">From</option>
                    {Array.from({ length: 30 }, (_, i) => 18 + i).map((age) => (
                      <option key={age} value={age}>{age}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="ageTo" className="block text-sm font-medium text-text mb-2">
                    Age To
                  </label>
                  <select
                    id="ageTo"
                    value={searchForm.ageTo}
                    onChange={(e) => setSearchForm({ ...searchForm, ageTo: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  >
                    <option value="">To</option>
                    {Array.from({ length: 30 }, (_, i) => 18 + i).map((age) => (
                      <option key={age} value={age}>{age}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="community" className="block text-sm font-medium text-text mb-2">
                    Community
                  </label>
                  <select
                    id="community"
                    value={searchForm.community}
                    onChange={(e) => setSearchForm({ ...searchForm, community: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  >
                    <option value="">All Communities</option>
                    {communities.map((comm, i) => (
                      <option key={i} value={comm.name.toLowerCase().replace(/\s+/g, '-')}>
                        {comm.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="city" className="block text-sm font-medium text-text mb-2">
                    City
                  </label>
                  <input
                    type="text"
                    id="city"
                    placeholder="Enter city"
                    value={searchForm.city}
                    onChange={(e) => setSearchForm({ ...searchForm, city: e.target.value })}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-8 py-4 rounded-lg bg-primary text-white font-semibold text-lg hover:bg-primary-dark transition-all shadow-lg"
                >
                  Search Now
                </button>
                <Link
                  to="/dashboard"
                  className="w-full sm:w-auto px-8 py-4 rounded-lg border-2 border-primary text-primary font-semibold text-lg hover:bg-primary/5 transition-all text-center"
                >
                  Advanced Search
                </Link>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-20 bg-cream">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-primary mb-4">
              Why Choose BSS Matrimony?
            </h2>
            <p className="text-text/70 max-w-2xl mx-auto">
              Built on 51 years of trust, our platform combines traditional values with modern technology
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-xl font-serif font-bold text-primary mb-3">{feature.title}</h3>
                <p className="text-text/70 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Communities Section */}
      <section className="py-16 lg:py-20">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-primary mb-4">
              Communities We Serve
            </h2>
            <p className="text-text/70 max-w-2xl mx-auto">
              Dedicated to Brahmin & Vaishnav communities with deep understanding of traditions, gotras, and family values
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
            {communitiesData.map((community, index) => (
              <Link
                key={index}
                to={`/dashboard?community=${community.name.toLowerCase().replace(/\s+/g, '-')}`}
                className="bg-white rounded-xl p-6 shadow-sm border border-border hover:shadow-lg hover:border-primary/50 transition-all group"
              >
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-serif font-bold text-primary group-hover:text-primary-dark transition-colors">
                    {community.name}
                  </h3>
                  <span className="text-gold font-semibold">{community.count}+</span>
                </div>
                <p className="text-text/60 text-sm">Active Profiles</p>
              </Link>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-all"
            >
              View All Communities →
            </Link>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-16 lg:py-20 bg-cream">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-primary mb-4">
              Our Gallery
            </h2>
            <p className="text-text/70 max-w-2xl mx-auto">
              Explore our community events and celebrate the unions we've helped create
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-4xl mx-auto">
            <Link
              to="/event-gallery"
              className="bg-white rounded-2xl p-8 shadow-sm border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center group"
            >
              <div className="text-5xl mb-4">📸</div>
              <h3 className="text-xl font-serif font-bold text-primary mb-3 group-hover:text-primary-dark transition-colors">
                Event Gallery
              </h3>
              <p className="text-text/70 leading-relaxed">
                Photos from past Brahman Seva Samaj events and celebrations
              </p>
            </Link>
            <Link
              to="/success-gallery"
              className="bg-white rounded-2xl p-8 shadow-sm border border-border hover:shadow-xl hover:-translate-y-1 transition-all duration-300 text-center group"
            >
              <div className="text-5xl mb-4">💑</div>
              <h3 className="text-xl font-serif font-bold text-primary mb-3 group-hover:text-primary-dark transition-colors">
                Success Gallery
              </h3>
              <p className="text-text/70 leading-relaxed">
                Celebrated marriages and engagements from our community
              </p>
            </Link>
          </div>
        </div>
      </section>

      {/* Success Stories Section (only shown when there are real stories) */}
      {successStories.length > 0 && (
      <section className="py-16 lg:py-20 bg-cream">
        <div className="container">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-serif font-bold text-primary mb-4">
              Blessed Unions
            </h2>
            <p className="text-text/70 max-w-2xl mx-auto">
              Real stories from families who found their perfect match through BSS Matrimony
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {successStories.slice(0, 3).map((story, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-48">
                  {story.photo_url ? (
                    <img
                      src={story.photo_url}
                      alt={`${story.male_name} & ${story.female_name}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary/40 text-4xl">
                      💍
                    </div>
                  )}
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
                    <p className="font-serif font-bold text-lg">{story.male_name} & {story.female_name}</p>
                    <p className="text-gold text-sm">{story.photo_type_display}</p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-text/70 leading-relaxed">
                    {story.male_title} &amp; {story.female_title}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link
              to="/success-gallery"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-all"
            >
              View All Success Stories →
            </Link>
          </div>
        </div>
      </section>
      )}

      {/* CTA Section */}
      <section className="py-16 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary-dark to-primary" />
        <div className="absolute inset-0 ornament-pattern opacity-10" aria-hidden="true" />
        <div className="relative container text-center">
          <h2 className="text-3xl lg:text-4xl xl:text-5xl font-serif font-bold text-white mb-6">
            Begin Your Journey Today
          </h2>
          <p className="text-primary-light text-lg lg:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Join Brahman Seva Samaj, trusted for 51 years, for finding your life partner.
            Registration is chargeable. Fees are paid offline through Brahman Seva Samaj.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-10 py-4 rounded-lg bg-gold text-primary font-semibold text-lg hover:bg-gold-dark transition-all shadow-lg hover:shadow-xl"
            >
              Start Registration
            </Link>
            <a
              href="mailto:bsskandivali@gmail.com"
              className="w-full sm:w-auto px-10 py-4 rounded-lg border-2 border-white text-white font-semibold text-lg hover:bg-white/10 transition-all text-center"
            >
              Contact Us
            </a>
          </div>
          <p className="mt-8 text-primary-light text-sm">
            🕉️ Serving the community since 1974 • 51st Year of Sacred Service 🕉️
          </p>
        </div>
      </section>
    </div>
  );
}