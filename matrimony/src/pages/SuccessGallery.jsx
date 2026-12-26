import React, { useEffect, useState } from 'react';
import { API_URL } from '../utils/api';

export default function SuccessGallery() {
  const [successStories, setSuccessStories] = useState([]);
  const [loading, setLoading] = useState(true);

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
    </div>
  );
}