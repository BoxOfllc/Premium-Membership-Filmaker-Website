// WHAT: Reusable HLS video player component using Clappr.js from TVStartup CDN
// WHY: The template uses OTT-hosted .m3u8 streams for trailers and full films —
//      Clappr is the official player per the tech stack. This replaces all YouTube embeds.

import React, { useEffect, useRef, useState } from 'react';

// WHAT: Unique ID counter to prevent DOM collisions when multiple players exist
let playerIdCounter = 0;

export default function ClapprPlayer({
  source,
  autoPlay = false,
  muted = false,
  loop = false,
  controls = true,
  className = '',
  onReady,
  onError,
}) {
  const containerRef = useRef(null);
  const playerInstanceRef = useRef(null);
  const [containerId] = useState(() => `clappr-player-${++playerIdCounter}`);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    if (!source) return;

    let destroyed = false;

    const initPlayer = async () => {
      // WHAT: Load Clappr script from TVStartup CDN if not already loaded
      // WHY: Script is loaded once globally — subsequent player instances reuse it
      if (!window.Clappr) {
        await new Promise((resolve, reject) => {
          // Check if script is already being loaded
          const existing = document.querySelector('script[data-clappr]');
          if (existing) {
            existing.addEventListener('load', resolve);
            existing.addEventListener('error', reject);
            return;
          }
          const script = document.createElement('script');
          script.src = 'https://vod-lb-cdn.tvstartupengine.com/tvs-asset/library/clappr.min.js';
          script.async = true;
          script.setAttribute('data-clappr', 'true');
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      if (destroyed || !containerRef.current) return;

      // WHAT: Destroy any existing player instance before creating a new one
      // WHY: Prevents memory leaks and duplicate player DOM elements
      if (playerInstanceRef.current) {
        playerInstanceRef.current.destroy();
        playerInstanceRef.current = null;
      }

      const playerConfig = {
        parentId: `#${containerId}`,
        source: source,
        width: '100%',
        height: '100%',
        autoPlay: autoPlay,
        mute: muted,
        loop: loop,
        playback: {
          controls: controls,
          playInline: true,
          crossOrigin: 'anonymous',
        },
        plugins: { core: [], playback: [] },
      };

      // WHAT: For background video usage (hero), hide all chrome and disable interaction
      if (!controls) {
        playerConfig.chromeless = true;
        playerConfig.allowUserInteraction = false;
      }

      const player = new window.Clappr.Player(playerConfig);
      playerInstanceRef.current = player;

      // WHAT: Clear loading state on READY, PLAY, and TIMEUPDATE events
      // WHY: PLAYER_READY alone doesn't always fire reliably with HLS streams —
      //      listening to multiple events ensures the spinner goes away once playback starts
      player.on(window.Clappr.Events.PLAYER_READY, () => {
        if (!destroyed) {
          setIsLoading(false);
          onReady?.();
        }
      });

      player.on(window.Clappr.Events.PLAYER_PLAY, () => {
        if (!destroyed) setIsLoading(false);
      });

      player.on(window.Clappr.Events.PLAYER_TIMEUPDATE, () => {
        if (!destroyed) setIsLoading(false);
      });

      player.on(window.Clappr.Events.PLAYER_ERROR, (err) => {
        if (!destroyed) {
          setHasError(true);
          setIsLoading(false);
          onError?.(err);
        }
      });

      // WHAT: For looping — restart playback when stream ends
      // WHY: Clappr's built-in loop can be unreliable with HLS; this ensures it restarts
      if (loop) {
        player.on(window.Clappr.Events.PLAYER_ENDED, () => {
          if (!destroyed && playerInstanceRef.current) {
            playerInstanceRef.current.seek(0);
            playerInstanceRef.current.play();
          }
        });
      }
    };

    initPlayer();

    return () => {
      destroyed = true;
      if (playerInstanceRef.current) {
        playerInstanceRef.current.destroy();
        playerInstanceRef.current = null;
      }
    };
  }, [source, autoPlay, muted, loop, controls, containerId]);

  if (!source) return null;

  return (
    <div className={`relative w-full h-full ${className}`}>
      <div id={containerId} ref={containerRef} className="w-full h-full" />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/80">
          <div className="w-8 h-8 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        </div>
      )}
      {hasError && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/90">
          <p className="text-zinc-400 text-sm">Unable to load video</p>
        </div>
      )}
    </div>
  );
}