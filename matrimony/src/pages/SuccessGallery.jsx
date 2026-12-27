import React, { useEffect, useState, useCallback } from 'react';
import { API_URL } from '../utils/api';

export default function SuccessGallery() {
  const [successStories, setSuccessStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStory, setSelectedStory] = useState(null);

  useEffect(() => {
    fetchSuccessStories();
  }, []);

  const fetchSuccessStories = async () => {
    try {
      const res = await fetch(`${API_URL}/success-stories/`);
      if (res.ok) {
        const data = await res.json();
        setSuccessStories(Array.isArray(data) ? data : data.results || []);
      }
    } catch (err) {
      console.error('Error fetching success stories:', err);
    } finally {
      setLoading(false);
    }
  };

  const closeModal = useCallback(() => setSelectedStory(null), []);

  useEffect(() => {
    if (!selectedStory) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeModal();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [selectedStory, closeModal]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="text-center mb-16">
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-primary mb-4">
          Success Gallery
        </h2>
        <p className="text-text/70 max-w-2xl mx-auto">
          Celebrated marriages and engagements from our community
        </p>
      </div>

      {successStories.length === 0 ? (
        <div className="text-center text-text/60">
          No success stories found. Stories are posted by administrators.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
          {successStories.map((story) => (
            <button
              type="button"
              key={story.id}
              className="text-left bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-xl transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
              onClick={() => setSelectedStory(story)}
            >
              <div className="relative bg-cream">
                {story.photo_url ? (
                  <img
                    src={story.photo_url}
                    alt={`${story.male_name} & ${story.female_name}`}
                    className="w-full h-48 object-contain"
                  />
                ) : (
                  <div className="w-full h-48 bg-primary/10 flex items-center justify-center text-primary/40 text-4xl">
                    💍
                  </div>
                )}
                {story.photo_type_display && (
                  <div className="absolute top-2 right-2 bg-primary text-white text-xs font-bold rounded px-2 py-1">
                    {story.photo_type_display}
                  </div>
                )}
              </div>
              <div className="p-6">
                <h3 className="font-serif font-bold text-primary mb-2">
                  {story.male_name} &amp; {story.female_name}
                </h3>
                <p className="text-gold text-sm mb-3">
                  {story.date ? new Date(story.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }) : 'No date available'}
                </p>
                <div className="space-y-1 text-sm text-text/70">
                  <p><span className="font-medium">Groom:</span> {story.male_title}</p>
                  <p><span className="font-medium">Bride:</span> {story.female_title}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}

      {selectedStory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-6"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-start justify-between gap-4 bg-white/95 backdrop-blur px-5 py-4 border-b border-border">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-primary">
                  {selectedStory.male_name} &amp; {selectedStory.female_name}
                </h2>
                <p className="text-gold text-xs sm:text-sm mt-1">
                  {selectedStory.date ? new Date(selectedStory.date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  }) : 'No date available'}
                </p>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="shrink-0 w-9 h-9 rounded-full bg-cream hover:bg-primary/10 text-primary text-lg leading-none flex items-center justify-center"
              >
                ✕
              </button>
            </div>

            <div className="p-5">
              {selectedStory.photo_url ? (
                <div className="bg-black rounded-xl overflow-hidden">
                  <img
                    src={selectedStory.photo_url}
                    alt={`${selectedStory.male_name} & ${selectedStory.female_name}`}
                    className="w-full max-h-[55vh] object-contain"
                  />
                </div>
              ) : (
                <div className="bg-primary/10 rounded-xl w-full h-56 flex items-center justify-center text-primary/40 text-4xl">
                  💍
                </div>
              )}

              <div className="mt-5 space-y-2 text-sm text-text/80">
                <p><span className="font-medium text-text">Groom:</span> {selectedStory.male_name} — {selectedStory.male_title}</p>
                <p><span className="font-medium text-text">Bride:</span> {selectedStory.female_name} — {selectedStory.female_title}</p>
              </div>

              {selectedStory.photo_type_display && (
                <p className="text-text/50 text-xs mt-4">
                  {selectedStory.photo_type_display}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
