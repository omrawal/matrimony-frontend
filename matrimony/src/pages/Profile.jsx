import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../utils/api';
import Select from 'react-select';
import { FILTER_LOCATION_OPTIONS, FILTER_CAST_OPTIONS } from '../utils/constants';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [activeTab, setActiveTab] = useState('details');

  // Form State
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    age: '',
    cast: '',
    location: '',
    education: '',
    profession: '',
    preferences: '',
    bio: '',
    height: '',
    weight: '',
    complexion: '',
    body_type: '',
    marital_status: 'never_married',
    manglik: 'any',
    shani: 'any',
    diet: 'vegetarian',
    mother_tongue: '',
    father_name: '',
    father_occupation: '',
    mother_name: '',
    mother_occupation: '',
    siblings: '',
    family_type: '',
    family_values: '',
    family_location: '',
    time_of_birth: '',
    place_of_birth: '',
  });

  const fetchProfile = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await axios.get(`${API_URL}/me/`, {
        headers: { Authorization: `Token ${token}` }
      });
      setUser(res.data);
      setFormData({
        first_name: res.data.first_name || '',
        last_name: res.data.last_name || '',
        age: res.data.age || '',
        cast: res.data.cast || '',
        location: res.data.location || '',
        education: res.data.education || '',
        profession: res.data.profession || '',
        preferences: res.data.preferences || '',
        bio: res.data.bio || '',
        height: res.data.height || '',
        weight: res.data.weight || '',
        complexion: res.data.complexion || '',
        body_type: res.data.body_type || '',
        marital_status: res.data.marital_status || 'never_married',
        manglik: res.data.manglik || 'any',
        shani: res.data.shani || 'any',
        diet: res.data.diet || 'vegetarian',
        mother_tongue: res.data.mother_tongue || '',
        father_name: res.data.father_name || '',
        father_occupation: res.data.father_occupation || '',
        mother_name: res.data.mother_name || '',
        mother_occupation: res.data.mother_occupation || '',
        siblings: res.data.siblings || '',
        family_type: res.data.family_type || '',
        family_values: res.data.family_values || '',
        family_location: res.data.family_location || '',
        time_of_birth: res.data.time_of_birth || '',
        place_of_birth: res.data.place_of_birth || '',
      });
    } catch (err) {
      console.error("Failed to load profile", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSelectChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleSaveDetails = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    const token = localStorage.getItem('token');
    try {
      await axios.patch(`${API_URL}/me/`, formData, {
        headers: { Authorization: `Token ${token}` }
      });
      alert("Profile details updated successfully!");
      fetchProfile();
    } catch (err) {
      console.error("Failed to update profile", err);
      alert("Failed to update details.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePhotoUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    const token = localStorage.getItem('token');

    try {
      const uploadData = new FormData();
      uploadData.append('file', file);

      const cloudinaryRes = await axios.post(`${API_URL}/cloudinary-upload/`,
        uploadData,
        { headers: { Authorization: `Token ${token}` } }
      );

      const { secure_url } = cloudinaryRes.data;

      await axios.post(`${API_URL}/me/photos/add/`,
        { url: secure_url },
        { headers: { Authorization: `Token ${token}` } }
      );

      fetchProfile();
    } catch (error) {
      console.error('Upload failed:', error);
      alert('Failed to upload image.');
    } finally {
      setIsUploading(false);
    }
  };

  const handlePhotoAction = async (url, action) => {
    const token = localStorage.getItem('token');
    try {
      await axios.post(`${API_URL}/me/photos/${action}/`,
        { url: url },
        { headers: { Authorization: `Token ${token}` } }
      );
      fetchProfile();
    } catch (err) {
      console.error(`Action ${action} failed`, err);
    }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  const tabs = [
    { id: 'details', label: 'Personal Details', icon: '👤' },
    { id: 'family', label: 'Family Background', icon: '👨‍👩‍👧‍👦' },
    { id: 'horoscope', label: 'Horoscope', icon: '🔮' },
    { id: 'photos', label: 'Photos', icon: '📸' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-3xl font-serif font-bold text-primary">Manage My Profile</h1>
        <div className="flex items-center gap-3">
          {/* <span className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium">
            {user?.membership_status === 'premium' ? '💎 Premium' : 'Basic Member'}
          </span>
          <span className="px-3 py-1.5 rounded-full bg-gold/20 text-gold-dark text-sm font-medium">
            {user?.profile_completion || 0}% Complete
          </span> */}
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl shadow-sm border border-border overflow-hidden">
        <div className="flex border-b border-border overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab.id
                  ? 'text-primary border-b-2 border-primary bg-primary/5'
                  : 'text-text/60 hover:text-text hover:bg-cream'
              }`}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6 lg:p-8">
          {activeTab === 'details' && (
            <form onSubmit={handleSaveDetails} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">First Name</label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Last Name</label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Age</label>
                  <input
                    type="number"
                    name="age"
                    value={formData.age}
                    onChange={handleInputChange}
                    min="18"
                    max="100"
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Height</label>
                  <input
                    type="text"
                    name="height"
                    value={formData.height}
                    onChange={handleInputChange}
                    placeholder="e.g., 5'6 inches"
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Community / Cast</label>
                  <Select
                    options={FILTER_CAST_OPTIONS}
                    value={FILTER_CAST_OPTIONS.find(o => o.value === formData.cast)}
                    onChange={(o) => handleSelectChange('cast', o.value)}
                    className="text-sm text-black"
                    styles={{
                      control: (base) => ({
                        ...base,
                        backgroundColor: '#FDFBF7',
                        borderColor: '#E7E5E4',
                        '&:hover': { borderColor: '#7C2D12' },
                      }),
                      menu: (base) => ({ ...base, backgroundColor: '#FDFBF7' }),
                      option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isSelected ? '#7C2D12' : '#FDFBF7',
                        color: state.isSelected ? 'white' : '#1C1917',
                      }),
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Location</label>
                  <Select
                    options={FILTER_LOCATION_OPTIONS}
                    value={FILTER_LOCATION_OPTIONS.find(o => o.value === formData.location)}
                    onChange={(o) => handleSelectChange('location', o.value)}
                    className="text-sm text-black"
                    styles={{
                      control: (base) => ({
                        ...base,
                        backgroundColor: '#FDFBF7',
                        borderColor: '#E7E5E4',
                        '&:hover': { borderColor: '#7C2D12' },
                      }),
                      menu: (base) => ({ ...base, backgroundColor: '#FDFBF7' }),
                      option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isSelected ? '#7C2D12' : '#FDFBF7',
                        color: state.isSelected ? 'white' : '#1C1917',
                      }),
                    }}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Education</label>
                  <input
                    type="text"
                    name="education"
                    value={formData.education}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Profession</label>
                  <input
                    type="text"
                    name="profession"
                    value={formData.profession}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Weight (kg)</label>
                  <input
                    type="number"
                    name="weight"
                    value={formData.weight}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Complexion</label>
                  <select
                    name="complexion"
                    value={formData.complexion}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="Fair">Fair</option>
                    <option value="Wheatish">Wheatish</option>
                    <option value="Dusky">Dusky</option>
                    <option value="Dark">Dark</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Body Type</label>
                  <select
                    name="body_type"
                    value={formData.body_type}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="slim">Slim</option>
                    <option value="athletic">Athletic</option>
                    <option value="average">Average</option>
                    <option value="heavy">Heavy</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Marital Status</label>
                  <select
                    name="marital_status"
                    value={formData.marital_status}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="never_married">Never Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Manglik</label>
                  <select
                    name="manglik"
                    value={formData.manglik}
                    onChange={handleInputChange}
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
                    name="diet"
                    value={formData.diet}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="vegetarian">Vegetarian</option>
                    <option value="eggetarian">Eggetarian</option>
                    <option value="non_vegetarian">Non-Vegetarian</option>
                    <option value="vegan">Vegan</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Mother Tongue</label>
                  <input
                    type="text"
                    name="mother_tongue"
                    value={formData.mother_tongue}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <label className="block text-sm font-medium text-text mb-2">About Me</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleInputChange}
                  rows="4"
                  className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text mb-2">Expectations from Partner</label>
                <textarea
                  name="preferences"
                  value={formData.preferences}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-8 py-3 rounded-lg bg-primary text-white font-semibold hover:bg-primary-dark transition-all shadow-lg"
                >
                  {isSaving ? 'Saving Changes...' : 'Save Details'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'family' && (
            <form onSubmit={handleSaveDetails} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Father's Name</label>
                  <input
                    type="text"
                    name="father_name"
                    value={formData.father_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Father's Occupation</label>
                  <input
                    type="text"
                    name="father_occupation"
                    value={formData.father_occupation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Mother's Name</label>
                  <input
                    type="text"
                    name="mother_name"
                    value={formData.mother_name}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Mother's Occupation</label>
                  <input
                    type="text"
                    name="mother_occupation"
                    value={formData.mother_occupation}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Siblings</label>
                  <input
                    type="text"
                    name="siblings"
                    value={formData.siblings}
                    onChange={handleInputChange}
                    placeholder="e.g., 1 brother, 2 sisters"
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Family Type</label>
                  <select
                    name="family_type"
                    value={formData.family_type}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="joint">Joint Family</option>
                    <option value="nuclear">Nuclear Family</option>
                    <option value="extended">Extended Family</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Family Values</label>
                  <select
                    name="family_values"
                    value={formData.family_values}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">Select</option>
                    <option value="traditional">Traditional</option>
                    <option value="moderate">Moderate</option>
                    <option value="liberal">Liberal</option>
                    <option value="orthodox">Orthodox</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-text mb-2">Family Location</label>
                  <input
                    type="text"
                    name="family_location"
                    value={formData.family_location}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-8 py-3 rounded-lg bg-primary text-white font-semibold hover:bg-primary-dark transition-all shadow-lg"
                >
                  {isSaving ? 'Saving Changes...' : 'Save Details'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'horoscope' && (
            <form onSubmit={handleSaveDetails} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
              <label className="block text-sm font-medium text-text mb-2">Time of Birth</label>
                  <input
                type="time"
                name="time_of_birth"
                value={formData.time_of_birth}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
              <label className="block text-sm font-medium text-text mb-2">Place of Birth</label>
                  <input
                    type="text"
                name="place_of_birth"
                value={formData.place_of_birth}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
                  />
                </div>
                <div>
              <label className="block text-sm font-medium text-text mb-2">Manglik</label>
              <select
                name="manglik"
                value={formData.manglik}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="any">Any</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="partial">Partial</option>
              </select>
                </div>
                <div>
              <label className="block text-sm font-medium text-text mb-2">Shani</label>
              <select
                name="shani"
                value={formData.shani}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-lg border border-border bg-cream focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="any">Any</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
                <option value="partial">Partial</option>
              </select>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-8 py-3 rounded-lg bg-primary text-white font-semibold hover:bg-primary-dark transition-all shadow-lg"
                >
                  {isSaving ? 'Saving Changes...' : 'Save Details'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'photos' && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 pb-4 border-b border-border">
                <div>
                  <h2 className="text-xl font-serif font-bold text-primary">Photo Album</h2>
                  <p className="text-text/60 text-sm mt-1">New photos need staff approval before appearing publicly. You can delete photos or choose an approved profile picture without extra approval. Maximum 5 photos.</p>
                </div>
                <div>
                  <input type="file" accept="image/*" id="photo-upload" className="hidden" onChange={handlePhotoUpload} />
                  <label htmlFor="photo-upload" className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 bg-primary text-white text-sm font-semibold rounded-lg hover:bg-primary-dark transition-all shadow">
                    {isUploading ? 'Uploading...' : '+ Add Photo'}
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {user.album && user.album.map((url, idx) => {
                  const isProfilePic = url === user.profile_picture;
                  const isPending = user.pending_photos?.includes(url);
                  return (
                    <div
                      key={idx}
                      className={`relative group aspect-square rounded-xl overflow-hidden border-4 transition-all ${
                        isProfilePic ? 'border-primary' : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <img src={url} alt="Gallery" className="w-full h-full object-cover" />

                      {isProfilePic && (
                        <div className="absolute top-2 left-2 bg-primary text-white text-xs font-bold px-2 py-1 rounded shadow">
                          Profile Pic
                        </div>
                      )}
                      {isPending && (
                        <div className="absolute bottom-2 left-2 bg-amber-500 text-white text-xs font-bold px-2 py-1 rounded shadow">
                          Awaiting approval
                        </div>
                      )}

                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                        {!isProfilePic && !isPending && (
                          <button
                            onClick={() => handlePhotoAction(url, 'set-profile')}
                            className="bg-white text-text text-xs font-bold px-3 py-1.5 rounded hover:bg-cream transition"
                          >
                            Make Profile Pic
                          </button>
                        )}
                        <button
                          onClick={() => handlePhotoAction(url, 'delete')}
                          className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded hover:bg-red-600 transition"
                        >
                          Delete Photo
                        </button>
                      </div>
                    </div>
                  );
                })}
                {(!user.album || user.album.length < 5) && (
                  <label
                    htmlFor="photo-upload"
                    className="relative group aspect-square rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-all flex flex-col items-center justify-center gap-2 cursor-pointer bg-cream/50"
                  >
                    <span className="text-4xl text-text/30 group-hover:text-primary transition-colors">+</span>
                    <span className="text-text/50 text-sm font-medium">Add Photo</span>
                    <input type="file" accept="image/*" id="photo-upload" className="hidden" onChange={handlePhotoUpload} />
                  </label>
                )}
              </div>

              {(!user.album || user.album.length === 0) && (
                <div className="text-center py-12 text-text/50">
                  <p className="text-lg mb-2">No photos uploaded yet</p>
                  <p className="text-sm">Add photos to increase your profile visibility and matches</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}