// WHAT: Horizontal pill selector for choosing between trailer cuts (1:30, 60s, 30s, 15s, etc.)
// WHY: Filmmakers prepare multiple trailer cuts — this lets viewers pick the one they want

import React from 'react';

function formatDuration(seconds) {
  if (!seconds) return '';
  if (seconds >= 60) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0 ? `${mins}:${String(secs).padStart(2, '0')}` : `${mins}:00`;
  }
  return `0:${String(seconds).padStart(2, '0')}`;
}

export default function TrailerSelector({ trailers, selected, onSelect }) {
  return (
    <div className="flex items-center justify-center gap-2 px-4 py-3 bg-zinc-900 border-t border-zinc-800">
      {trailers.map((trailer) => {
        const isActive = selected?.id === trailer.id;
        return (
          <button
            key={trailer.id}
            onClick={() => onSelect(trailer)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all ${
              isActive
                ? 'bg-red-600 text-white'
                : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
            }`}
          >
            {trailer.label}
            {trailer.duration_seconds ? ` (${formatDuration(trailer.duration_seconds)})` : ''}
          </button>
        );
      })}
    </div>
  );
}