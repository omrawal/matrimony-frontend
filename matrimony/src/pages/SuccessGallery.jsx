import React, { useEffect, useState } from 'react';
import { API_URL } from '../utils/api';

const modalStyles = {
  overlay: 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm',
  container: 'bg-white rounded-3xl w-full max-w-2xl max-h-screen overflow-y-auto p-6',
  closeButton: 'absolute top-4 right-4 p-2 hover:bg-gray-100 rounded',
  title: 'text-2xl font-serif font-bold text-primary mb-4',
  description: 'text-text/80 text-sm line-clamp-4 mb-6',
  photo: 'relative w-full mb-6',
  photoImg: 'w-full aspect-square object-contain rounded-lg',
  prevButton: 'absolute left-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded hover:bg-gray-100',
  nextButton: 'absolute right-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded hover:bg-gray-100',
  contentTitle: 'text-xl font-serif font-bold text-primary mb-2',
  contentMeta: 'text-text/70 text-sm',
};

export default function SuccessGallery() {
  const [successStories, setSuccessStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openModal, setOpenModal] = useState(false);
  const [selectedStory, setSelectedStory] = useState(null);

  useEffect(() => {
    fetchSuccessStories();
  }, []);

  const fetchSuccessStories = async () => {
    try {
      const res = await fetch(`${API_URL}/success-stories/`);
      if (res.ok) {
        const data = await res.json();
        setSuccessStories(data);
      }
    } catch (err) {
      console.error('Error fetching success stories:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const handleModalClose = () => setOpenModal(false);
  const handleModalOpen = (story) => {
    setSelectedStory(story);
    setOpenModal(true);
  };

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
            <div
              key={story.id}
              className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-xl transition-all duration-300 cursor-pointer"
              onClick={() => handleModalOpen(story)}
            >
              <div className="relative">
                {story.photo_url ? (
                  <img
                    src={story.photo_url}
                    alt={`${story.male_name} & ${story.female_name}`}
                    className="w-full h-48 object-contain cursor-pointer"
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
            </div>
          ))}
        </div>
      )}

      {/* Success Story Modal */}
      {openModal && selectedStory && (
        <div {...modalStyles.overlay} onClick={e => e.target === event.currentTarget && handleModalClose()}>
          <div {...modalStyles.container} onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="fixed top-4 right-4 p-2 rounded-lg bg-white hover:bg-gray-100 transition-colors z-10"
              onClick={handleModalClose}
            >
              ✕ Close
            </button>
            
            <h1 className="text-3xl font-serif font-bold text-primary mb-6">
              {selectedStory.male_name} &amp; {selectedStory.female_name}
            </h1>
            
            {/* Photo */}
            <div className="relative mb-8">
              {selectedStory.photo_url ? (
                <img
                  src={selectedStory.photo_url}
                  alt={`${selectedStory.male_name} & ${selectedStory.female_name}`}
                  className={modalStyles.photoImg}
                />
              ) : (
                <div className="bg-primary/10 rounded-lg w-full h-64 flex items-center justify-center text-primary/40 text-4xl">
                  💍
                </div>
              )}
              
              {/* Navigation buttons for multiple photos if needed */}
              {selectedStory.photo_type_display && (
                <>
                  <button
                    type="button"
                    className={modalStyles.prevButton}
                    onClick={() => console.log('prev photo')}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className={modalStyles.nextButton}
                    onClick={() => console.log('next photo')}
                  >
                    →
                  </button>
                </>
              )}
            </div>
            
            <div className="mb-8">
              <p className="text-text/80 text-sm line-clamp-4 mb-6">
                {selectedStory.date ? new Date(selectedStory.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                }) : 'No date available'}
              </p>
              <p className="text-gold text-sm mb-4">
                {selectedStory.male_title} &amp; {selectedStory.female_title}
              </p>
            </div>
            
            <div className="flex justify-between">
              <span className="text-text/50 text-xs">
                {selectedStory.photo_type_display || 'Marriage Story'}
              </span>
              <button
                type="button"
                className="px-4 py-2 rounded-lg border border-primary text-primary font-medium hover:bg-primary/5 transition-colors"
                onClick={handleModalClose}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}