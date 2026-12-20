import React, { useCallback, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAdminAuth, usePermissions } from '../hooks/usePermissions';
import AdminIdProofImage from '../components/AdminIdProofImage';
import { API_URL } from '../utils/api';

const detailGroups = [
  {
    title: 'Account & Personal Information',
    fields: [
      ['first_name', 'First name'],
      ['last_name', 'Last name'],
      ['email', 'Email', 'email'],
      ['phone_number', 'Phone number', 'tel'],
      ['date_of_birth', 'Date of birth', 'date'],
      ['gender', 'Gender', 'select'],
      ['height', 'Height'],
      ['weight', 'Weight (kg)', 'number'],
      ['complexion', 'Complexion'],
      ['cast', 'Community / cast'],
      ['location', 'Location'],
    ],
  },
  {
    title: 'Preferences & About',
    fields: [
      ['education', 'Education'],
      ['profession', 'Profession'],
      ['bio', 'About', 'textarea'],
      ['preferences', 'Partner preferences', 'textarea'],
      ['pref_age_min', 'Preferred minimum age', 'number'],
      ['pref_age_max', 'Preferred maximum age', 'number'],
      ['pref_location', 'Preferred location'],
      ['pref_cast', 'Preferred community'],
    ],
  },
  {
    title: 'Birth & Lifestyle',
    fields: [
      ['time_of_birth', 'Time of birth', 'time'],
      ['place_of_birth', 'Place of birth'],
      ['astrology', 'Astrology'],
      ['diet', 'Diet'],
      ['drink', 'Alcohol'],
      ['body_type', 'Body type'],
      ['marital_status', 'Marital status'],
      ['manglik', 'Manglik'],
      ['shani', 'Shani'],
    ],
  },
  {
    title: 'Family & Contact',
    fields: [
      ['mother_name', "Mother's name"],
      ['mother_occupation', "Mother's occupation"],
      ['mother_contact', "Mother's contact", 'tel'],
      ['father_name', "Father's name"],
      ['father_occupation', "Father's occupation"],
      ['father_contact', "Father's contact", 'tel'],
      ['siblings', 'Siblings'],
      ['family_type', 'Family type'],
      ['family_values', 'Family values'],
      ['family_location', 'Family location'],
      ['mother_tongue', 'Mother tongue'],
      ['address', 'Address', 'textarea'],
    ],
  },
];

const numberFields = new Set(['weight', 'pref_age_min', 'pref_age_max']);

export default function AdminVerifications() {
  const [searchParams] = useSearchParams();
  const { isAdmin, loading: authLoading } = useAdminAuth();
  const { hasPermission, loading: permissionsLoading } = usePermissions();
  const [verifications, setVerifications] = useState([]);
  const [loadingVerifications, setLoadingVerifications] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [reviewUser, setReviewUser] = useState(null);
  const [details, setDetails] = useState({});
  const [saving, setSaving] = useState(false);

  const canView = hasPermission('verifications.view');
  const canApprove = hasPermission('verifications.approve');
  const canReject = hasPermission('verifications.reject');

  const openReview = useCallback((user) => {
    setReviewUser(user);
    setDetails(Object.fromEntries(
      detailGroups.flatMap(group => group.fields.map(([field]) => [field, user[field] ?? '']))
    ));
  }, []);

  useEffect(() => {
    if (authLoading || permissionsLoading) return;
    if (isAdmin && canView) {
      fetchVerifications();
    } else {
      setLoadingVerifications(false);
    }
  }, [isAdmin, authLoading, permissionsLoading, canView]);

  useEffect(() => {
    const reviewId = searchParams.get('review');
    if (!reviewId || loadingVerifications) return;
    const user = verifications.find(candidate => String(candidate.id) === reviewId);
    if (user) openReview(user);
  }, [loadingVerifications, openReview, searchParams, verifications]);

  const fetchVerifications = async () => {
    setLoadingVerifications(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/pending-verifications/`, {
        headers: { Authorization: `Token ${token}` }
      });
      if (!res.ok) throw new Error('Unable to load pending verifications.');
      const data = await res.json();
      setVerifications(data.map(user => ({
        ...user,
        selectedPhotos: [...user.profile_photos],
      })));
    } catch (err) {
      console.error('Error fetching verifications:', err);
      window.alert(err.message || 'Unable to load pending verifications.');
    } finally {
      setLoadingVerifications(false);
    }
  };

  const handleVerify = async (action) => {
    if (!reviewUser) return;
    if (action === 'approve' && reviewUser.selectedPhotos.length === 0) {
      window.alert('Select at least one profile photo to approve.');
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
      const res = await fetch(`${API_URL}/admin/verify-user/${reviewUser.id}/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Token ${token}`
        },
        body: JSON.stringify({
          action,
          approved_photos: action === 'approve' ? reviewUser.selectedPhotos : [],
          ...(action === 'approve' ? details : {}),
        })
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || Object.values(error).flat().join(' ') || 'Unable to update profile approval.');
      }
      setReviewUser(null);
      await fetchVerifications();
    } catch (err) {
      console.error('Error verifying user:', err);
      window.alert(err.message || 'Unable to update profile approval.');
    } finally {
      setSaving(false);
    }
  };

  const togglePhotoSelection = (photoUrl) => {
    setReviewUser(current => {
      if (!current) return current;
      const selectedPhotos = current.selectedPhotos.includes(photoUrl)
        ? current.selectedPhotos.filter(url => url !== photoUrl)
        : [...current.selectedPhotos, photoUrl];
      return { ...current, selectedPhotos };
    });
  };

  if (authLoading || permissionsLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin || !canView) return <div>Access denied: verification-view permission required.</div>;

  const filteredVerifications = verifications.filter(user =>
    (user.full_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.username || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (user.phone_number || '').includes(searchTerm)
  );

  return (
    <div className="w-full min-w-0">
      <h1 className="text-2xl font-serif font-bold text-primary mb-6">Pending Verifications</h1>

      <div className="mb-6">
        <input
          type="text"
          placeholder="Search by name, email, phone, or BSS ID..."
          value={searchTerm}
          onChange={event => setSearchTerm(event.target.value)}
          className="w-full p-2 border border-border rounded-lg"
        />
      </div>

      {loadingVerifications ? (
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full table-auto">
            <thead>
              <tr>
                <th className="text-left p-2 bg-primary text-white">Name</th>
                <th className="text-left p-2 bg-primary text-white">Contact</th>
                <th className="text-left p-2 bg-primary text-white">BSS ID</th>
                <th className="text-left p-2 bg-primary text-white">Submitted</th>
                <th className="text-left p-2 bg-primary text-white">Pending photos</th>
                <th className="text-left p-2 bg-primary text-white">Review</th>
              </tr>
            </thead>
            <tbody>
              {filteredVerifications.map(user => (
                <tr key={user.id} className="border-b border-border/50">
                  <td className="p-2">{user.full_name}</td>
                  <td className="p-2">{user.email || user.phone_number}</td>
                  <td className="p-2">{user.username}</td>
                  <td className="p-2">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="p-2">{user.profile_photos.length}</td>
                  <td className="p-2">
                    <button
                      type="button"
                      onClick={() => openReview(user)}
                      className="rounded bg-primary px-3 py-1 text-white hover:bg-primary-dark"
                    >
                      Review details
                    </button>
                  </td>
                </tr>
              ))}
              {filteredVerifications.length === 0 && (
                <tr><td colSpan="6" className="p-8 text-center text-text/60">No pending verifications found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {reviewUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-6">
          <div className="max-h-[95vh] w-full max-w-6xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6">
            <div className="mb-5 flex items-start justify-between gap-4 border-b border-border pb-4">
              <div>
                <h2 className="text-xl font-serif font-bold text-primary">Review {reviewUser.full_name}</h2>
                <p className="mt-1 text-sm text-text/60">
                  {reviewUser.username} · Submitted {new Date(reviewUser.created_at).toLocaleDateString()}
                </p>
              </div>
              <button type="button" onClick={() => setReviewUser(null)} className="text-2xl text-text/50" aria-label="Close review">×</button>
            </div>

            <div className="mb-6 space-y-5">
              {detailGroups.map(group => (
                <section key={group.title}>
                  <h3 className="mb-3 font-semibold text-primary">{group.title}</h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {group.fields.map(([field, label, type]) => (
                      <label key={field} className={type === 'textarea' ? 'sm:col-span-2 lg:col-span-3' : ''}>
                        <span className="mb-1 block text-xs font-semibold text-text/60">{label}</span>
                        {type === 'textarea' ? (
                          <textarea
                            value={details[field]}
                            onChange={event => setDetails(current => ({ ...current, [field]: event.target.value }))}
                            rows={2}
                            className="w-full rounded-lg border border-border p-2 text-sm"
                          />
                        ) : field === 'gender' ? (
                          <select
                            value={details[field]}
                            onChange={event => setDetails(current => ({ ...current, [field]: event.target.value }))}
                            className="w-full rounded-lg border border-border bg-white p-2 text-sm"
                          >
                            <option value="">Not specified</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                          </select>
                        ) : (
                          <input
                            type={type || (numberFields.has(field) ? 'number' : 'text')}
                            value={details[field]}
                            onChange={event => setDetails(current => ({ ...current, [field]: event.target.value }))}
                            className="w-full rounded-lg border border-border p-2 text-sm"
                          />
                        )}
                      </label>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <section className="mb-6 border-t border-border pt-5">
              <h3 className="mb-3 font-semibold text-primary">Submitted ID proofs</h3>
              {reviewUser.id_proofs.length ? (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {reviewUser.id_proofs.map(proof => (
                    <AdminIdProofImage key={proof.id} proof={proof} className="h-36 w-full rounded border border-border object-contain" />
                  ))}
                </div>
              ) : <p className="text-sm text-text/50">No submitted ID proofs.</p>}
            </section>

            <section className="mb-6 border-t border-border pt-5">
              <h3 className="mb-1 font-semibold text-primary">Profile photos</h3>
              <p className="mb-3 text-xs text-text/60">Checked photos are approved; unchecked photos are removed when the profile is approved.</p>
              {reviewUser.profile_photos.length ? (
                <div className="flex flex-wrap gap-3">
                  {reviewUser.profile_photos.map((url, index) => (
                    <label key={`${reviewUser.id}-${index}`} className="relative cursor-pointer">
                      <img src={url} alt={`Profile photo ${index + 1}`} className="h-24 w-24 rounded border border-border object-cover" />
                      <input
                        type="checkbox"
                        checked={reviewUser.selectedPhotos.includes(url)}
                        onChange={() => togglePhotoSelection(url)}
                        className="absolute left-1 top-1 h-5 w-5 accent-green-600"
                      />
                    </label>
                  ))}
                </div>
              ) : <p className="text-sm text-text/50">No pending profile photos.</p>}
            </section>

            <div className="flex flex-wrap justify-end gap-3 border-t border-border pt-4">
              <button type="button" onClick={() => setReviewUser(null)} disabled={saving} className="rounded border border-border px-4 py-2 font-semibold">
                Cancel
              </button>
              {canReject && (
                <button type="button" onClick={() => handleVerify('reject')} disabled={saving} className="rounded bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
                  Reject profile
                </button>
              )}
              {canApprove && (
                <button type="button" onClick={() => handleVerify('approve')} disabled={saving} className="rounded bg-green-600 px-4 py-2 font-semibold text-white disabled:opacity-50">
                  {saving ? 'Saving...' : 'Save details & approve'}
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
