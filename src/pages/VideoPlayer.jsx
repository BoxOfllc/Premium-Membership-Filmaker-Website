import React, { useEffect, useRef, useState } from 'react';

export default function VideoPlayer() {
  const playerRef = useRef(null);
  const [playerReady, setPlayerReady] = useState(false);

  useEffect(() => {
    // Load Clappr library
    const script = document.createElement('script');
    script.src = 'https://vod-lb-cdn.tvstartupengine.com/tvs-asset/library/clappr.min.js';
    script.async = true;
    script.onload = () => {
      initializePlayer();
    };
    document.body.appendChild(script);

    return () => {
      // Cleanup player
      if (window.clapprPlayer) {
        window.clapprPlayer.destroy();
      }
      document.body.removeChild(script);
    };
  }, []);

  const initializePlayer = () => {
    if (window.Clappr && playerRef.current) {
      window.clapprPlayer = new window.Clappr.Player({
        parentId: '#video_holder',
        source: 'https://vod-lb-cdn.tvstartupengine.com/tvs-vod/prod/media/5b6de909-626f-4885-b817-f79a2005d9f5/42a33e97-436d-45a8-b246-7a1a411968c3/videos/71b7f317-479f-4950-a713-7b984699b1b6/output/media-2/stream.m3u8',
        width: '100%',
        height: '100%',
        autoPlay: false,
        plugins: {
          core: [],
          playback: [],
        },
      });
      setPlayerReady(true);
    }
  };

  return (
    <div className="min-h-screen bg-black">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold text-white mb-6 text-center">
            Seed of Doubt - Watch Now
          </h1>
          
          <div className="relative bg-black rounded-lg overflow-hidden shadow-2xl">
            <div 
              id="video_holder" 
              ref={playerRef}
              className="w-full"
              style={{ 
                aspectRatio: '16/9',
                minHeight: '400px'
              }}
            />
            {!playerReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
                <div className="text-white text-lg">Loading player...</div>
              </div>
            )}
          </div>

          <div className="mt-6 text-center text-gray-400 text-sm">
            <p>Enjoy watching Seed of Doubt</p>
          </div>
        </div>
      </div>
    </div>
  );
}