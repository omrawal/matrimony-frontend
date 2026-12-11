import React, { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
  const [searchForm, setSearchForm] = useState({
    gender: '',
    ageFrom: '',
    ageTo: '',
    community: '',
    city: '',
  });

  const communities = [
    { name: 'Brahmin - Iyer', count: 1247 },
    { name: 'Brahmin - Iyengar', count: 892 },
    { name: 'Brahmin - Madhwa', count: 567 },
    { name: 'Brahmin - Smartha', count: 445 },
    { name: 'Vaishnav - Pushtimarg', count: 334 },
    { name: 'Vaishnav - Ramanuja', count: 289 },
    { name: 'Brahmin - Niyogi', count: 234 },
    { name: 'Brahmin - Havyaka', count: 187 },
  ];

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

  const successStories = [
    {
      couple: 'Priya & Rahul',
      community: 'Iyer Brahmin',
      location: 'Chennai',
      image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=400&h=400&fit=crop',
      story: 'Found each other through BSS Matrimony after 6 months. Our families connected instantly over shared values.',
    },
    {
      couple: 'Anjali & Vikram',
      community: 'Iyengar Brahmin',
      location: 'Bangalore',
      image: 'https://images.unsplash.com/photo-1583939003579-730e3918a45a?w=400&h=400&fit=crop',
      story: 'Traditional arranged marriage made modern. BSS helped us find compatibility beyond horoscopes.',
    },
    {
      couple: 'Meera & Arjun',
      community: 'Vaishnav - Pushtimarg',
      location: 'Mumbai',
      image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=400&h=400&fit=crop',
      story: 'As Vaishnavs, we appreciated the community-specific filters. Married within a year of joining.',
    },
  ];

  const stats = [
    { number: '51+', label: 'Years of Service' },
    { number: '25,000+', label: 'Successful Matches' },
    { number: '15,000+', label: 'Active Profiles' },
    { number: '500+', label: 'Communities Served' },
  ];

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    Object.entries(searchForm).forEach(([key, value]) => {
      if (value) params.append(key, value);
    });
    window.location.href = `/search?${params.toString()}`;
  };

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
                Register Free
              </Link>
              <Link
                to="/search"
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
            {stats.map((stat, index) => (
              <div key={index} className="text-center border-r border-primary-light last:border-0">
                <div className="text-3xl lg:text-4xl font-serif font-bold mb-2">{stat.number}</div>
                <div className="text-primary-light text-sm lg:text-base">{stat.label}</div>
              </div>
            ))}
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
                Search through thousands of verified profiles from Brahmin & Vaishnav communities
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
                    <option value="iyer">Brahmin - Iyer</option>
                    <option value="iyengar">Brahmin - Iyengar</option>
                    <option value="madhwa">Brahmin - Madhwa</option>
                    <option value="smartha">Brahmin - Smartha</option>
                    <option value="niyogi">Brahmin - Niyogi</option>
                    <option value="havyaka">Brahmin - Havyaka</option>
                    <option value="pushtimarg">Vaishnav - Pushtimarg</option>
                    <option value="ramanuja">Vaishnav - Ramanuja</option>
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
                  to="/search"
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
            {communities.map((community, index) => (
              <Link
                key={index}
                to={`/search?community=${community.name.toLowerCase().replace(/\s+/g, '-')}`}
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
              to="/communities"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-all"
            >
              View All Communities →
            </Link>
          </div>
        </div>
      </section>

      {/* Success Stories Section */}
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
            {successStories.map((story, index) => (
              <div
                key={index}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-48">
                  <img
                    src={story.image}
                    alt={`${story.couple} - ${story.community}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-white">
                    <p className="font-serif font-bold text-lg">{story.couple}</p>
                    <p className="text-gold text-sm">{story.community} • {story.location}</p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-text/70 leading-relaxed italic">"{story.story}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 lg:py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary-dark to-primary" />
        <div className="absolute inset-0 ornament-pattern opacity-10" aria-hidden="true" />
        <div className="relative container text-center">
          <h2 className="text-3xl lg:text-4xl xl:text-5xl font-serif font-bold text-white mb-6">
            Begin Your Journey Today
          </h2>
          <p className="text-primary-light text-lg lg:text-xl mb-10 max-w-2xl mx-auto leading-relaxed">
            Join thousands of families who trust Brahman Seva Samaj for finding their life partners.
            Registration is free and takes just a few minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-10 py-4 rounded-lg bg-gold text-primary font-semibold text-lg hover:bg-gold-dark transition-all shadow-lg hover:shadow-xl"
            >
              Register Free Now
            </Link>
            <Link
              to="/contact"
              className="w-full sm:w-auto px-10 py-4 rounded-lg border-2 border-white text-white font-semibold text-lg hover:bg-white/10 transition-all"
            >
              Contact Us
            </Link>
          </div>
          <p className="mt-8 text-primary-light text-sm">
            🕉️ Serving the community since 1974 • 51st Year of Sacred Service 🕉️
          </p>
        </div>
      </section>
    </div>
  );
}