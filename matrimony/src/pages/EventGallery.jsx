import React, { useEffect, useState } from 'react';
import { API_URL } from '../utils/api';

const PAGE_SIZE = 4;

export default function EventGallery() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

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
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-border hover:shadow-xl transition-all duration-300"
              >
                <div className="relative h-48">
                  {event.thumbnail_url ? (
                    <img
                      src={event.thumbnail_url}
                      alt={event.event_title}
                      className="w-full h-full object-cover"
                    />
                  ) : event.photo_urls && event.photo_urls.length > 0 ? (
                    <div className="grid grid-cols-2 grid-rows-2 w-full h-full gap-0.5 bg-border">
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
                    <div className="w-full h-full bg-primary/10 flex items-center justify-center text-primary/40 text-4xl">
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
    </div>
  );
}