import React, { useEffect, useState, useCallback } from 'react';
import { API_URL } from '../utils/api';

const PAGE_SIZE = 4;

export default function EventGallery() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_URL}/events/`);
      if (res.ok) {
        const data = await res.json();
        setEvents(Array.isArray(data) ? data : data.results || []);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (event) => {
    setSelectedEvent(event);
    setPhotoIndex(0);
  };

  const closeModal = useCallback(() => {
    setSelectedEvent(null);
    setPhotoIndex(0);
  }, []);

  const modalPhotos = selectedEvent
    ? (selectedEvent.photo_urls && selectedEvent.photo_urls.length > 0
        ? selectedEvent.photo_urls
        : selectedEvent.thumbnail_url
          ? [selectedEvent.thumbnail_url]
          : [])
    : [];

  const nextPhoto = useCallback(() => {
    setPhotoIndex((i) => (modalPhotos.length ? (i + 1) % modalPhotos.length : 0));
  }, [modalPhotos.length]);

  const prevPhoto = useCallback(() => {
    setPhotoIndex((i) => (modalPhotos.length ? (i - 1 + modalPhotos.length) % modalPhotos.length : 0));
  }, [modalPhotos.length]);

  useEffect(() => {
    if (!selectedEvent) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [selectedEvent, closeModal, nextPhoto, prevPhoto]);

  if (loading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const sortedEvents = [...events].sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
  const totalPages = Math.max(1, Math.ceil(sortedEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const displayEvents = sortedEvents.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  return (
    <div>
      <div className="text-center mb-16">
        <h2 className="text-3xl lg:text-4xl font-serif font-bold text-primary mb-4">
          Event Gallery
        </h2>
        <p className="text-text/70 max-w-2xl mx-auto">
          Photos from past Brahman Seva Samaj events
        </p>
      </div>

      {displayEvents.length === 0 ? (
        <div className="text-center text-text/60">
          No events found. Events are posted by administrators.
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {displayEvents.map((event) => (
              <button
                type="button"
                key={event.id}
                className="text-left bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-xl transition-all duration-300 cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/40"
                onClick={() => openModal(event)}
              >
                <div className="relative bg-cream">
                  {event.thumbnail_url ? (
                    <img
                      src={event.thumbnail_url}
                      alt={event.event_title}
                      className="w-full h-48 object-contain"
                    />
                  ) : event.photo_urls && event.photo_urls.length > 0 ? (
                    <div className="grid grid-cols-2 grid-rows-2 w-full h-48 gap-0.5 bg-border">
                      {event.photo_urls.slice(0, 4).map((url, i) => (
                        <img
                          key={i}
                          src={url}
                          alt={`${event.event_title} ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-primary/10 flex items-center justify-center text-primary/40 text-4xl">
                      📸
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="font-serif font-bold text-primary mb-2">{event.event_title}</h3>
                  <p className="text-text/60 text-sm line-clamp-2">
                    {event.description || 'No description available'}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-gold text-sm">
                      {new Date(event.event_date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </span>
                    <span className="text-text/50 text-xs">
                      {event.photos_count} photos
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 mt-12">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-5 py-2 rounded-lg border border-border bg-white text-primary font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/5 transition-colors"
              >
                Previous
              </button>
              <span className="text-text/70 text-sm">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="px-5 py-2 rounded-lg border border-border bg-white text-primary font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-primary/5 transition-colors"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-3 sm:p-6"
          onClick={closeModal}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-2xl w-full max-w-4xl max-h-[92vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 flex items-start justify-between gap-4 bg-white/95 backdrop-blur px-5 py-4 border-b border-border">
              <div>
                <h2 className="text-xl sm:text-2xl font-serif font-bold text-primary">
                  {selectedEvent.event_title}
                </h2>
                <p className="text-gold text-xs sm:text-sm mt-1">
                  {new Date(selectedEvent.event_date).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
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
              {modalPhotos.length > 0 ? (
                <div className="relative bg-black rounded-xl overflow-hidden">
                  <img
                    src={modalPhotos[photoIndex]}
                    alt={`${selectedEvent.event_title} ${photoIndex + 1}`}
                    className="w-full max-h-[55vh] object-contain"
                  />

                  {modalPhotos.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={prevPhoto}
                        aria-label="Previous photo"
                        className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-primary text-xl flex items-center justify-center shadow"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={nextPhoto}
                        aria-label="Next photo"
                        className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white text-primary text-xl flex items-center justify-center shadow"
                      >
                        ›
                      </button>
                      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white text-xs px-3 py-1 rounded-full">
                        {photoIndex + 1} / {modalPhotos.length}
                      </div>
                    </>
                  )}
                </div>
              ) : (
                <div className="bg-primary/10 rounded-xl w-full h-56 flex items-center justify-center text-primary/40 text-4xl">
                  📸
                </div>
              )}

              {modalPhotos.length > 1 && (
                <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                  {modalPhotos.map((url, i) => (
                    <button
                      type="button"
                      key={i}
                      onClick={() => setPhotoIndex(i)}
                      aria-label={`View photo ${i + 1}`}
                      className={`shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-colors ${
                        i === photoIndex ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-5">
                <p className="text-text/80 text-sm whitespace-pre-line">
                  {selectedEvent.description || 'No description available'}
                </p>
                <p className="text-text/50 text-xs mt-4">
                  {selectedEvent.photos_count} photos
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
