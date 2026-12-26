import React, { useEffect, useState } from 'react';
import { API_URL } from '../utils/api';

const PAGE_SIZE = 4;

const modalStyles = {
  overlay: 'fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm',
  container: 'bg-white rounded-3xl w-full max-w-5xl max-h-screen overflow-y-auto p-6',
  closeButton: 'absolute top-4 right-4 p-2 hover:bg-gray-100 rounded',
  title: 'text-2xl font-serif font-bold text-primary mb-4',
  description: 'text-text/80 text-sm line-clamp-4 mb-6',
  carousel: 'relative w-full mb-6',
  carouselItem: 'w-full aspect-square object-cover rounded-lg',
  prevButton: 'absolute left-4 top-1/2 -translate-y-1/2 bg-white p-2 rounded hover:bg-gray-100',
  nextButton: 'absolute right-4 top-1/2 -translate-y-1/2 bg-white p-2 rounded hover:bg-gray-100',
  contentTitle: 'text-xl font-serif font-bold text-primary mb-2',
  contentMeta: 'text-text/70 text-sm',
};

export default function EventGallery() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [openModal, setOpenModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const res = await fetch(`${API_URL}/events/`);
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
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

  const sortedEvents = [...events].sort((a, b) => new Date(b.event_date) - new Date(a.event_date));
  const totalPages = Math.max(1, Math.ceil(sortedEvents.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const displayEvents = sortedEvents.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleModalClose = () => setOpenModal(false);
  const handleModalOpen = (event) => {
    setSelectedEvent(event);
    setOpenModal(true);
  };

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
              <div
                key={event.id}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-xl transition-all duration-300 cursor-pointer"
                onClick={() => handleModalOpen(event)}
              >
                <div className="relative">
                  {event.thumbnail_url ? (
                    <img
                      src={event.thumbnail_url}
                      alt={event.event_title}
                      className="w-full h-48 object-contain cursor-pointer"
                      onClick={() => handleModalOpen(event)}
                    />
                  ) : event.photo_urls && event.photo_urls.length > 0 ? (
                    <div className="grid grid-cols-2 grid-rows-2 w-full gap-0.5 bg-border">
                      {event.photo_urls.slice(0, 4).map((url, i) => (
                        <img
                          key={i}
                          src={url}
                          alt={`${event.event_title} ${i + 1}`}
                          className="w-full h-24 object-contain cursor-pointer"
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
              </div>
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

      {/* Event Modal */}
      {openModal && selectedEvent && (
        <div {...modalStyles.overlay} onClick={e => e.target === event.currentTarget && handleModalClose()}>
          <div {...modalStyles.container} onClick={e => e.stopPropagation()}>
            <button
              type="button"
              className="fixed top-4 right-4 p-2 rounded-lg bg-white hover:bg-gray-100 transition-colors z-10"
              onClick={handleModalClose}
            >
              ✕ Close
            </button>
            
            <h1 className="text-3xl font-serif font-bold text-primary mb-6">{selectedEvent.event_title}</h1>
            
            {/* Image Carousel */}
            <div className="relative mb-8">
              {selectedEvent.photo_urls && selectedEvent.photo_urls.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {selectedEvent.photo_urls.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={selectedEvent.event_title}
                      className="rounded-lg w-full h-64 object-cover"
                    />
                  ))}
                </div>
              ) : selectedEvent.thumbnail_url ? (
                <img
                  src={selectedEvent.thumbnail_url}
      alt={selectedEvent.event_title}
      className="rounded-lg w-full h-64 object-cover"
    />
              ) : (
                <div className="bg-primary/10 rounded-lg w-full h-64 flex items-center justify-center text-primary/40 text-4xl">
                  📸
                </div>
              )}
              
              {/* Navigation buttons */}
              {selectedEvent.photo_urls && selectedEvent.photo_urls.length > 1 && (
                <>
                  <button
                    type="button"
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded hover:bg-gray-100 transition-colors z-10"
                    onClick={() => console.log('prev')}
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-white p-2 rounded hover:bg-gray-100 transition-colors z-10"
                    onClick={() => console.log('next')}
                  >
                    →
                  </button>
                </>
              )}
            </div>
            
            <div className="mb-8">
              <p className="text-text/80 text-sm line-clamp-4 mb-6">
                {selectedEvent.description || 'No description available'}
              </p>
              <p className="text-gold text-sm">
                Event Date: {new Date(selectedEvent.event_date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            
            <div className="flex justify-between">
              <span className="text-text/50 text-xs">
                {selectedEvent.photos_count} photos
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