// pages/WatchFilm.jsx
// Cinematic movie player with ticket validation
// Requires valid ticket code to watch

import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { ArrowLeft, Maximize, Minimize } from 'lucide-react';

export default function WatchFilm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ticketFromUrl = searchParams.get('ticket');

  const playerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showControls, setShowControls] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const controlsTimeoutRef = useRef(null);
  
  // Ticket validation states
  const [ticketCode, setTicketCode] = useState(ticketFromUrl || '');
  const [validating, setValidating] = useState(false);
  const [accessGranted, setAccessGranted] = useState(false);
  const [movieData, setMovieData] = useState(null);

  // Auto-validate if ticket in URL
  useEffect(() => {
    if (ticketFromUrl) {
      validateTicket(ticketFromUrl);
    } else {
      setIsLoading(false);
    }
  }, [ticketFromUrl]);

  // Initialize player when access granted
  useEffect(() => {
    if (accessGranted && movieData) {
      loadClapprPlayer();
    }

    // Cleanup on unmount
    return () => {
      if (window.clapprPlayer) {
        window.clapprPlayer.destroy();
      }
    };
  }, [accessGranted, movieData]);

  const validateTicket = async (code) => {
    setValidating(true);
    setError(null);

    try {
      const response = await base44.functions.invoke('validateTicket', {
        ticket_code: code
      });

      if (response.data.access_granted) {
        setAccessGranted(true);
        setMovieData(response.data.movie_data);
        setIsLoading(false);
      } else {
        setError(response.data.error || 'Invalid ticket code');
        setIsLoading(false);
      }
    } catch (err) {
      console.error('Validation error:', err);
      setError('Failed to validate ticket - please try again');
      setIsLoading(false);
    } finally {
      setValidating(false);
    }
  };

  const loadClapprPlayer = async () => {
    try {
      // Load Clappr library if not already loaded
      if (!window.Clappr) {
        await loadScript('https://vod-lb-cdn.tvstartupengine.com/tvs-asset/library/clappr.min.js');
      }

      // Initialize player with stream from validated ticket
      window.clapprPlayer = new window.Clappr.Player({
        parentId: '#video_holder',
        source: movieData.video_url,
        width: '100%',
        height: '100%',
        autoPlay: false,
        mute: false,
        poster: movieData.poster || '',
        playback: {
          controls: true,
          playInline: true,
          crossOrigin: 'anonymous',
        },
        plugins: {
          core: [],
          playback: [],
        },
      });

      // Listen for player events
      window.clapprPlayer.on(window.Clappr.Events.PLAYER_READY, () => {
        setIsLoading(false);
        console.log('Player ready');
      });

      window.clapprPlayer.on(window.Clappr.Events.PLAYER_ERROR, (error) => {
        setError('Unable to load video. Please try again later.');
        setIsLoading(false);
        console.error('Player error:', error);
      });

    } catch (err) {
      setError('Failed to initialize video player.');
      setIsLoading(false);
      console.error('Initialization error:', err);
    }
  };

  const loadScript = (src) => {
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.body.appendChild(script);
    });
  };

  const handleMouseMove = () => {
    setShowControls(true);
    
    // Clear existing timeout
    if (controlsTimeoutRef.current) {
      clearTimeout(controlsTimeoutRef.current);
    }

    // Hide controls after 3 seconds of inactivity
    controlsTimeoutRef.current = setTimeout(() => {
      if (window.clapprPlayer && !window.clapprPlayer.isPaused()) {
        setShowControls(false);
      }
    }, 3000);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      playerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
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

  return (
    <div 
      className="watch-film-container"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setShowControls(false)}
    >
      {/* Background with cinematic grain */}
      <div className="cinema-background" />

      {/* Top Navigation Bar */}
      <nav className={`top-nav ${showControls ? 'visible' : 'hidden'}`}>
        <button 
          onClick={() => navigate('/')} 
          className="back-button"
          aria-label="Back to home"
        >
          <ArrowLeft size={24} />
          <span>Back</span>
        </button>
        
        <div className="film-title-header">
          <h1>Seed of Doubt</h1>
        </div>

        <button 
          onClick={toggleFullscreen}
          className="fullscreen-button"
          aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
        >
          {isFullscreen ? <Minimize size={24} /> : <Maximize size={24} />}
        </button>
      </nav>

      {/* Main Player Container */}
      <div className="player-wrapper" ref={playerRef}>
        {/* Loading State */}
        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner">
              <div className="film-reel"></div>
              <p>Loading Film...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="error-overlay">
            <div className="error-content">
              <div className="error-icon">⚠</div>
              <h2>Playback Error</h2>
              <p>{error}</p>
              <button onClick={() => window.location.reload()} className="retry-button">
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Video Player */}
        <div id="video_holder" className="video-player"></div>

        {/* Custom Overlay for Branding */}
        <div className={`player-overlay ${showControls ? 'visible' : 'hidden'}`}>
          <div className="overlay-gradient"></div>
        </div>
      </div>

      {/* Film Information Panel */}
      <aside className={`film-info ${showControls ? 'visible' : 'hidden'}`}>
        <div className="info-content">
          <h2 className="film-title">Seed of Doubt</h2>
          <p className="film-tagline">A Psychological Thriller</p>
          
          <div className="film-meta">
            <span className="meta-item">2024</span>
            <span className="meta-separator">•</span>
            <span className="meta-item">1h 42m</span>
            <span className="meta-separator">•</span>
            <span className="meta-item">Thriller</span>
          </div>

          <p className="film-synopsis">
            When a brilliant psychologist's past comes back to haunt her, she must 
            confront the darkness within to uncover a truth that could destroy everything 
            she holds dear. A gripping mystery with a shocking twist from director Jon L. Julsrud.
          </p>

          <div className="film-credits">
            <div className="credit-item">
              <span className="credit-label">Director</span>
              <span className="credit-value">Jon L. Julsrud</span>
            </div>
            <div className="credit-item">
              <span className="credit-label">Genre</span>
              <span className="credit-value">Psychological Thriller, Mystery</span>
            </div>
          </div>
        </div>
      </aside>

      <style jsx>{`
        .watch-film-container {
          position: fixed;
          inset: 0;
          background: #000;
          overflow: hidden;
          font-family: 'Geist', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        }

        .cinema-background {
          position: absolute;
          inset: 0;
          background: 
            radial-gradient(circle at 50% 50%, rgba(139, 92, 246, 0.03) 0%, transparent 70%),
            linear-gradient(180deg, #000 0%, #0a0a0a 50%, #000 100%);
          opacity: 0.4;
          z-index: 0;
        }

        .cinema-background::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: 
            repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,0,0,0.05) 2px, rgba(0,0,0,0.05) 4px);
          opacity: 0.03;
          animation: grain 8s steps(10) infinite;
        }

        @keyframes grain {
          0%, 100% { transform: translate(0, 0); }
          10% { transform: translate(-5%, -5%); }
          20% { transform: translate(-10%, 5%); }
          30% { transform: translate(5%, -10%); }
          40% { transform: translate(-5%, 15%); }
          50% { transform: translate(-10%, 5%); }
          60% { transform: translate(15%, 0); }
          70% { transform: translate(0, 10%); }
          80% { transform: translate(-15%, 0); }
          90% { transform: translate(10%, 5%); }
        }

        /* Navigation Bar */
        .top-nav {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 80px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 2rem;
          background: linear-gradient(180deg, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.6) 70%, transparent 100%);
          z-index: 100;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .top-nav.hidden {
          opacity: 0;
          transform: translateY(-20px);
          pointer-events: none;
        }

        .top-nav.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .back-button,
        .fullscreen-button {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: #fff;
          padding: 0.75rem 1.5rem;
          border-radius: 8px;
          font-size: 0.95rem;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
          backdrop-filter: blur(10px);
        }

        .back-button:hover,
        .fullscreen-button:hover {
          background: rgba(255, 255, 255, 0.2);
          border-color: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
        }

        .film-title-header h1 {
          color: #fff;
          font-size: 1.5rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          margin: 0;
        }

        /* Player Container */
        .player-wrapper {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 10;
        }

        .video-player {
          width: 100%;
          height: 100%;
          position: relative;
        }

        /* Loading State */
        .loading-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.95);
          z-index: 200;
        }

        .loading-spinner {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2rem;
        }

        .film-reel {
          width: 80px;
          height: 80px;
          border: 4px solid rgba(139, 92, 246, 0.3);
          border-top-color: #8b5cf6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .loading-spinner p {
          color: #fff;
          font-size: 1.1rem;
          font-weight: 500;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        /* Error State */
        .error-overlay {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(0, 0, 0, 0.95);
          z-index: 200;
        }

        .error-content {
          text-align: center;
          max-width: 400px;
          padding: 2rem;
        }

        .error-icon {
          font-size: 4rem;
          margin-bottom: 1rem;
          opacity: 0.6;
        }

        .error-content h2 {
          color: #fff;
          font-size: 1.75rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .error-content p {
          color: rgba(255, 255, 255, 0.7);
          font-size: 1rem;
          line-height: 1.6;
          margin-bottom: 2rem;
        }

        .retry-button {
          background: #8b5cf6;
          color: #fff;
          border: none;
          padding: 0.875rem 2rem;
          border-radius: 8px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .retry-button:hover {
          background: #7c3aed;
          transform: translateY(-2px);
          box-shadow: 0 10px 30px rgba(139, 92, 246, 0.3);
        }

        /* Player Overlay */
        .player-overlay {
          position: absolute;
          inset: 0;
          pointer-events: none;
          transition: opacity 0.4s ease;
          z-index: 50;
        }

        .player-overlay.hidden {
          opacity: 0;
        }

        .player-overlay.visible {
          opacity: 1;
        }

        .overlay-gradient {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to bottom,
            transparent 0%,
            transparent 60%,
            rgba(0, 0, 0, 0.4) 90%,
            rgba(0, 0, 0, 0.8) 100%
          );
        }

        /* Film Information Panel */
        .film-info {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 2rem;
          background: linear-gradient(to top, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.7) 70%, transparent 100%);
          z-index: 90;
          transition: opacity 0.4s ease, transform 0.4s ease;
        }

        .film-info.hidden {
          opacity: 0;
          transform: translateY(20px);
          pointer-events: none;
        }

        .film-info.visible {
          opacity: 1;
          transform: translateY(0);
        }

        .info-content {
          max-width: 800px;
        }

        .film-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #fff;
          margin: 0 0 0.5rem 0;
          letter-spacing: -0.03em;
        }

        .film-tagline {
          font-size: 1.1rem;
          color: #8b5cf6;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin: 0 0 1rem 0;
        }

        .film-meta {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          margin-bottom: 1.5rem;
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.95rem;
        }

        .meta-separator {
          opacity: 0.5;
        }

        .film-synopsis {
          color: rgba(255, 255, 255, 0.85);
          font-size: 1.05rem;
          line-height: 1.7;
          margin-bottom: 1.5rem;
          max-width: 700px;
        }

        .film-credits {
          display: flex;
          gap: 3rem;
        }

        .credit-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .credit-label {
          font-size: 0.8rem;
          color: rgba(255, 255, 255, 0.5);
          text-transform: uppercase;
          letter-spacing: 0.1em;
          font-weight: 600;
        }

        .credit-value {
          font-size: 0.95rem;
          color: rgba(255, 255, 255, 0.9);
          font-weight: 500;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
          .top-nav {
            height: 60px;
            padding: 0 1rem;
          }

          .film-title-header h1 {
            font-size: 1.1rem;
          }

          .back-button span {
            display: none;
          }

          .film-info {
            padding: 1.5rem 1rem;
          }

          .film-title {
            font-size: 1.75rem;
          }

          .film-tagline {
            font-size: 0.9rem;
          }

          .film-synopsis {
            font-size: 0.95rem;
            margin-bottom: 1rem;
          }

          .film-credits {
            flex-direction: column;
            gap: 1rem;
          }
        }

        /* Fullscreen mode adjustments */
        :fullscreen .top-nav,
        :fullscreen .film-info {
          padding-left: 3rem;
          padding-right: 3rem;
        }
      `}</style>
    </div>
  );
}