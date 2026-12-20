import { useEffect, useState } from 'react';
import axios from 'axios';
import { API_URL } from '../utils/api';

export default function AdminIdProofImage({ proof, onClick, className = '' }) {
  const [imageUrl, setImageUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    const token = localStorage.getItem('admin_token') || localStorage.getItem('token');
    const endpoint = new URL(proof.url, API_URL).toString();

    axios.get(endpoint, {
      headers: { Authorization: `Token ${token}` },
      responseType: 'blob',
    }).then(({ data }) => {
      objectUrl = URL.createObjectURL(data);
      if (active) {
        setImageUrl(objectUrl);
      } else {
        URL.revokeObjectURL(objectUrl);
      }
    }).catch(() => {
      if (active) setFailed(true);
    });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [proof.url]);

  if (failed) {
    return <div className={`flex items-center justify-center bg-cream text-xs text-text/50 ${className}`}>ID proof unavailable</div>;
  }
  if (!imageUrl) {
    return <div className={`flex items-center justify-center bg-cream text-xs text-text/50 ${className}`}>Loading ID proof...</div>;
  }

  return (
    <img
      src={imageUrl}
      alt="ID proof"
      onClick={() => onClick?.(imageUrl)}
      className={className}
    />
  );
}
