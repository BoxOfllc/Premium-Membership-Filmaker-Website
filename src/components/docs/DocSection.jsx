import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function DocSection({ title, text, bullets, badges, subsections, className = '' }) {
  return (
    <Card className={`bg-zinc-900 border-zinc-800 ${className}`}>
      <CardHeader>
        <div className="flex items-center gap-3 flex-wrap">
          <CardTitle className="text-white text-lg font-light">{title}</CardTitle>
          {badges && badges.map((b, i) => (
            <Badge key={i} className={b.className}>{b.label}</Badge>
          ))}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {text && <p className="text-zinc-300 leading-relaxed text-sm">{text}</p>}
        {bullets && (
          <ul className="space-y-2">
            {bullets.map((bullet, i) => (
              <li key={i} className="text-zinc-300 text-sm flex items-start gap-3">
                <span className="text-red-500 mt-1.5 flex-shrink-0">•</span>
                <span className="flex-1">{bullet}</span>
              </li>
            ))}
          </ul>
        )}
        {subsections && subsections.map((sub, i) => (
          <div key={i} className="mt-4 pl-4 border-l-2 border-zinc-800">
            <h4 className="text-white font-medium text-sm mb-2">{sub.title}</h4>
            {sub.text && <p className="text-zinc-400 text-sm">{sub.text}</p>}
            {sub.bullets && (
              <ul className="space-y-1 mt-2">
                {sub.bullets.map((b, j) => (
                  <li key={j} className="text-zinc-400 text-sm flex items-start gap-2">
                    <span className="text-zinc-600 mt-1">–</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
            {sub.code && (
              <pre className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-green-400 text-xs mt-2 overflow-x-auto">
                {sub.code}
              </pre>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}