import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';

export default function WatchMovie() {
  const [searchParams] = useSearchParams();
  const ticketFromUrl = searchParams.get('ticket');

  const [ticketCode, setTicketCode] = useState(ticketFromUrl || '');
  const [validating, setValidating] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);
  const [movieData, setMovieData] = useState(null);
  const [error, setError] = useState(null);

  const videoHolderRef = useRef(null);
  const playerRef = useRef(null);

  // Auto-validate if ticket in URL
  useEffect(() => {
    if (ticketFromUrl) {
      validateTicket(ticketFromUrl);
    }
  }, [ticketFromUrl]);

  // Initialize player when access granted
  useEffect(() => {
    if (accessGranted && movieData) {
      loadClapprPlayer();
    }

    // Cleanup on unmount
    return () => {
      if (playerRef.current) {
        playerRef.current.destroy();
      }
    };
  }, [accessGranted, movieData]);

  const validateTicket = async (code) => {
    setValidating(true);
    setError(null);

    try {
      // Call backend proxy (keeps API key secure)
      const response = await base44.functions.invoke('validateTicket', {
        ticket_code: code
      });

      if (response.data.access_granted) {
        setAccessGranted(true);
        setMovieData(response.data.movie_data);
      } else {
        setError(response.data.error || 'Invalid ticket code');
      }
    } catch (err) {
      console.error('Validation error:', err);
      setError('Failed to validate ticket - please try again');
    } finally {
      setValidating(false);
    }
  };

  const loadClapprPlayer = () => {
    // Load Clappr.js library from CDN
    const script = document.createElement('script');
    script.src = 'https://vod-lb-cdn.tvstartupengine.com/tvs-asset/library/clappr.min.js';
    script.onload = () => {
      // Initialize Clappr player
      playerRef.current = new window.Clappr.Player({
        parentId: '#video_holder',
        source: movieData.stream_url,
        width: '100%',
        height: '100%',
        autoPlay: false,
        plugins: { core: [], playback: [] },
      });

      // Track viewing events
      playerRef.current.on(window.Clappr.Events.PLAYER_PLAY, () => {
        console.log('[Watch] Started playing');
      });

      playerRef.current.on(window.Clappr.Events.PLAYER_PAUSE, () => {
        console.log('[Watch] Paused');
      });

      playerRef.current.on(window.Clappr.Events.PLAYER_ENDED, () => {
        console.log('[Watch] Finished watching');
      });

      console.log('[Watch] Player initialized');
    };

    script.onerror = () => {
      setError('Failed to load video player - please refresh the page');
    };

    document.body.appendChild(script);
  };

  // Ticket entry form
  if (!accessGranted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900 px-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold mb-2">Enter Your Ticket Code</h1>
            <p className="text-gray-600">
              Use the code from your email or scan your QR code
            </p>
          </div>

          <div className="space-y-4">
            <input
              type="text"
              value={ticketCode}
              onChange={(e) => setTicketCode(e.target.value.toUpperCase())}
              placeholder="SEED-FV-A1B2"
              className="w-full px-4 py-4 border-2 border-gray-300 rounded-lg text-center text-xl font-mono tracking-wider focus:border-purple-500 focus:outline-none"
              maxLength={17}
              disabled={validating}
            />

            <button
              onClick={() => validateTicket(ticketCode)}
              disabled={validating || !ticketCode}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-4 px-6 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {validating ? 'Validating...' : 'Watch Now'}
            </button>

            {error && (
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg">
                <p className="font-semibold">Error</p>
                <p className="text-sm">{error}</p>
              </div>
            )}

            <div className="text-center text-sm text-gray-600 pt-4 border-t">
              <p>Don't have a ticket?</p>
              <a
                href="https://www.seedofdoubtmovie.com/BuyTicket"
                className="text-purple-600 hover:text-purple-700 font-semibold hover:underline"
              >
                Purchase one now →
              </a>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Video player
  return (
    <div className="w-full min-h-screen bg-black">
      {/* Clappr Player Container */}
      <div id="video_holder" ref={videoHolderRef} className="video-container"></div>

      {/* Movie Info */}
      <div className="container mx-auto py-8 px-4 text-white">
        <h1 className="text-3xl font-bold">{movieData.title}</h1>
        <p className="text-gray-400 mt-2">Enjoy the film!</p>

        {movieData.ticket_info && movieData.ticket_info.expires_at && (
          <p className="text-yellow-400 mt-4">
            ⏰ Access expires: {new Date(movieData.ticket_info.expires_at).toLocaleString()}
          </p>
        )}
      </div>

      <style>{`
        .video-container {
          width: 100%;
          max-width: 1280px;
          aspect-ratio: 16/9;
          margin: 0 auto;
          background: #000;
        }

        .clappr-watermark {
          display: none !important;
        }
      `}</style>
    </div>
  );
}