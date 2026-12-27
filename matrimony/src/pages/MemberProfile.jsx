import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../utils/api';

export default function MemberProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lightboxImg, setLightboxImg] = useState(null);

  // --- NEW: CONTACT MODAL STATE ---
  const [showContactModal, setShowContactModal] = useState(false);
  const [contactDetails, setContactDetails] = useState(null);
  const [contactError, setContactError] = useState('');
  const [loadingContact, setLoadingContact] = useState(false);

  // --- SHORTLIST STATE ---
  const [isShortlisted, setIsShortlisted] = useState(false);
  const [loadingShortlist, setLoadingShortlist] = useState(false);
  const [interestStatus, setInterestStatus] = useState('none');
  const [loadingInterest, setLoadingInterest] = useState(false);

  useEffect(() => {
    const fetchMemberProfile = async () => {
      const token = localStorage.getItem('token');
      try {
        const response = await axios.get(`${API_URL}/users/${id}/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setMember(response.data);
        setIsShortlisted(response.data.is_shortlisted || false);
        const interestResponse = await axios.get(`${API_URL}/users/${id}/interest/`, {
          headers: { Authorization: `Token ${token}` }
        });
        setInterestStatus(interestResponse.data.status);
      } catch (err) {
        console.error("Failed fetching member details", err);
      } finally {
        setLoading(false);
      }
    };
    fetchMemberProfile();
  }, [id]);

  // --- NEW: FETCH SECURE CONTACT DETAILS ---
  const fetchContactDetails = async () => {
    setLoadingContact(true);
    setContactError('');
    setShowContactModal(true); // Open modal immediately so user sees loading state

    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_URL}/users/${id}/contact/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setContactDetails(res.data);
      console.log("Fetched contact details:", res.data);
    } catch (err) {
      if (err.response && err.response.status === 403) {
        setContactError(err.response.data.error || 'Daily limit reached.');
        console.error("Contact fetch error:", err.response.data);
      } else {
        setContactError('Failed to load contact details securely.');
        console.error("Unexpected error fetching contact details", err);
      }
    } finally {
      setLoadingContact(false);
    }
  };

  // --- SHORTLIST HANDLER ---
  const handleShortlist = async () => {
    setLoadingShortlist(true);
    const token = localStorage.getItem('token');
    try {
      const res = await axios.post(`${API_URL}/users/${id}/shortlist/`, {}, {
        headers: { Authorization: `Token ${token}` }
      });
      setIsShortlisted(res.data.status === 'added');
    } catch (err) {
      alert("Failed to update shortlist.");
      console.error("Shortlist error:", err);
    } finally {
      setLoadingShortlist(false);
    }
  };

  const handleExpressInterest = async () => {
    setLoadingInterest(true);
    const token = localStorage.getItem('token');
    try {
      const response = await axios.post(`${API_URL}/users/${id}/interest/`, {}, {
        headers: { Authorization: `Token ${token}` }
      });
      setInterestStatus(response.data.status);
    } catch (err) {
      alert(err.response?.data?.detail || 'Could not express interest. Please try again.');
      console.error("Interest request error:", err);
    } finally {
      setLoadingInterest(false);
    }
  };

  if (loading) return (
    <div className="flex justify-center py-24">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!member) return (
    <div className="text-center py-12 bg-white rounded-xl border border-border">
      <p className="text-text/60 text-sm">Profile details could not be located or are restricted.</p>
      <button onClick={() => navigate('/dashboard')} className="mt-4 text-xs font-semibold text-primary underline">Return to Dashboard</button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">

      {/* Mobile back button */}
      <button
        onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/dashboard'))}
        className="sm:hidden -ml-2 inline-flex items-center gap-2 text-sm font-semibold text-text/60 hover:text-primary transition px-2 py-1"
      >
        ← Back
      </button>

      {/* Header / Avatar Section */}
      <div className="bg-white border border-border rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
        <div className="w-24 h-24 rounded-full bg-cream flex items-center justify-center text-4xl overflow-hidden border-2 border-primary/20">
          {member.profile_picture ? (
            <img
              src={member.profile_picture}
              alt={member.full_name}
              className="w-full h-full object-cover cursor-pointer"
              onClick={() => setLightboxImg(member.profile_picture)}
            />
          ) : (
            <span>👤</span>
          )}
        </div>

        <div className="flex-1 space-y-1">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-serif font-bold text-primary">{member.full_name}</h1>
            <span className="px-2.5 py-0.5 bg-gold/10 text-primary border border-gold/20 text-[10px] font-bold tracking-wider uppercase rounded-full">Premium Match</span>
          </div>
          <p className="text-sm font-medium text-text/70">
            {member.age || 'N/A'} Yrs • {member.cast || 'Community Not Disclosed'}
          </p>
          <p className="text-xs text-text/50">📍 Residing in {member.location || 'N/A'}</p>
        </div>

        <div className="flex flex-col gap-3 w-full sm:w-auto">
          <button
            onClick={fetchContactDetails}
            className="w-full sm:w-48 py-3 px-4 bg-primary hover:bg-primary-dark text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-colors shadow-sm"
          >
            📞 View Contact Details
          </button>
          <button 
            onClick={handleShortlist}
            disabled={loadingShortlist}
            aria-pressed={isShortlisted}
            className={`w-full sm:w-48 py-2.5 px-4 rounded-lg text-xs font-medium transition-colors ${
              isShortlisted 
                ? 'bg-gold/10 border border-gold text-primary hover:bg-red-50 hover:border-red-500 hover:text-red-500' 
                : 'border border-border text-text hover:bg-cream'
            }`}
          >
            {isShortlisted ? 'Remove Shortlist' : 'Add to Shortlist'}
          </button>
          <button
            onClick={handleExpressInterest}
            disabled={loadingInterest || interestStatus === 'pending' || interestStatus === 'accepted'}
            className="w-full sm:w-48 py-2.5 px-4 rounded-lg border border-primary text-primary text-xs font-medium transition-colors disabled:opacity-60"
          >
            {interestStatus === 'accepted'
              ? 'Mutual Interest'
              : interestStatus === 'pending'
                ? 'Interest Sent'
                : loadingInterest
                  ? 'Sending...'
                  : interestStatus === 'ignored'
                    ? 'Express Interest Again'
                    : 'Express Interest'}
          </button>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        {/* Left Column */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text/50 border-b border-border pb-2 mb-3">Personal Narrative</h3>
            <p className="text-sm text-text/70 leading-relaxed italic">
              "{member.bio || 'No public narrative bio uploaded by member yet.'}"
            </p>
          </div>

          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-border pb-2 mb-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-text/50">Photo Album</h3>
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full uppercase font-mono font-bold">
                {member.album?.length || 0} Photos
              </span>
            </div>

            {member.album && member.album.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {member.album.map((url, idx) => (
                  <div
                    key={idx}
                    onClick={() => setLightboxImg(url)}
                    className="aspect-square bg-cream rounded-xl overflow-hidden hover:opacity-90 transition-opacity cursor-pointer shadow-sm relative group"
                  >
                    <img src={url} alt={`Album ${idx + 1}`} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-xs font-semibold tracking-wide">
                      🔍 Expand
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-text/50 italic text-center py-6 bg-cream rounded-xl">
                This member hasn't uploaded any public photos.
              </p>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* NEW PUBLIC STATS CARD */}
          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text/50 border-b border-border pb-2 mb-3">Lifestyle & Background</h3>
            <ul className="space-y-3 text-sm text-text/70">
              <li className="flex justify-between"><strong>Height/Weight:</strong> <span>{member.height || 'N/A'} • {member.weight ? `${member.weight} kg` : 'N/A'}</span></li>
              <li className="flex justify-between"><strong>Complexion:</strong> <span>{member.complexion || 'N/A'}</span></li>
              <li className="flex justify-between"><strong>Diet & Drink:</strong> <span>{member.diet || 'N/A'} • {member.drink || 'N/A'}</span></li>
              <li className="flex justify-between"><strong>Astrology:</strong> <span>{member.astrology || 'N/A'}</span></li>
              <li className="flex justify-between"><strong>Birth Info:</strong> <span className="text-right">{member.time_of_birth || 'N/A'}<br />{member.place_of_birth || ''}</span></li>
              <li className="flex justify-between border-t border-border pt-2"><strong>Parents:</strong> <span className="text-right">{member.father_name || 'N/A'}<br />{member.mother_name || 'N/A'}</span></li>
            </ul>
          </div>

          <div className="bg-white border border-border rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold uppercase tracking-wider text-text/50 border-b border-border pb-2 mb-3">Expectations from Partner</h3>
            <p className="text-xs text-text/60 leading-relaxed">{member.preferences || 'Open to compatible backgrounds.'}</p>
          </div>
        </div>
      </div>

      {/* --- CONTACT DETAILS MODAL --- */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm" onClick={() => setShowContactModal(false)}>
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-border" onClick={e => e.stopPropagation()}>
            <button onClick={() => setShowContactModal(false)} className="absolute top-4 right-4 text-text/40 hover:text-text text-2xl font-light">&times;</button>
            
            <h2 className="text-xl font-serif font-bold text-primary mb-6 pr-8">Contact Details</h2>
            
            {loadingContact ? (
              <div className="flex justify-center py-12">
                <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : contactError ? (
              <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                <p className="text-red-700 text-sm font-medium">{contactError}</p>
              </div>
            ) : contactDetails ? (
              <div className="space-y-4">
                <div className="bg-cream p-3 rounded-lg">
                  <span className="block text-[10px] uppercase font-bold text-text/50 mb-1">Primary Phone</span>
                  <span className="font-semibold text-primary text-lg">{contactDetails.phone_number || 'N/A'}</span>
                </div>
                <div className="bg-cream p-3 rounded-lg">
                  <span className="block text-[10px] uppercase font-bold text-text/50 mb-1">Email Address</span>
                  <span className="font-semibold text-primary">{contactDetails.email || 'N/A'}</span>
                </div>

                <div className="border-t border-border pt-4 text-sm">
                  <p className="text-text/50 mb-2 font-medium">Family Contacts:</p>
                  <p className="text-text/70">Father: {contactDetails.father_contact || 'N/A'}</p>
                  <p className="text-text/70">Mother: {contactDetails.mother_contact || 'N/A'}</p>
                </div>

                <div className="border-t border-border pt-4 text-sm">
                  <p className="text-text/50 mb-2 font-medium">Residential Address:</p>
                  <p className="text-text/70">{contactDetails.address || 'Address not provided by user.'}</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      {/* --- LIGHTBOX MODAL --- */}
      {lightboxImg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4 backdrop-blur-sm transition-opacity" onClick={() => setLightboxImg(null)}>
          <div className="relative max-w-5xl w-full flex flex-col items-center" onClick={e => e.stopPropagation()}>
            <button onClick={() => setLightboxImg(null)} className="absolute -top-12 right-0 text-white/70 hover:text-white text-4xl font-light transition-colors">&times;</button>
            <img src={lightboxImg} alt="Enlarged User Album" className="max-h-[90vh] w-auto object-contain rounded-lg shadow-2xl" />
          </div>
        </div>
      )}
    </div>
  );
}