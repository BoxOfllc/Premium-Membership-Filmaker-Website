// WHAT: Embedded chat interface for the Distribution Consultant AI agent
// WHY: Gives filmmakers access to an experienced distribution advisor directly
//      from the Marketing Plan page without leaving their workflow

import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import ReactMarkdown from 'react-markdown';
import { Send, Loader2, Bot, User, Sparkles, MessageSquare } from 'lucide-react';

export default function DistributionConsultantChat() {
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef(null);

  // WHAT: Load or create a conversation with the distribution consultant agent
  useEffect(() => {
    const init = async () => {
      try {
        const convos = await base44.agents.listConversations({ agent_name: 'distribution_consultant' });
        if (convos?.length > 0) {
          const existing = await base44.agents.getConversation(convos[0].id);
          setConversation(existing);
          setMessages(existing.messages || []);
        } else {
          const newConvo = await base44.agents.createConversation({
            agent_name: 'distribution_consultant',
            metadata: { name: 'Distribution Strategy Session' }
          });
          setConversation(newConvo);
          setMessages([]);
        }
      } catch (err) {
        console.error('Failed to init conversation:', err);
      } finally {
        setIsLoading(false);
      }
    };
    init();
  }, []);

  // WHAT: Subscribe to real-time message updates (streaming)
  useEffect(() => {
    if (!conversation?.id) return;
    const unsubscribe = base44.agents.subscribeToConversation(conversation.id, (data) => {
      setMessages(data.messages || []);
    });
    return () => unsubscribe();
  }, [conversation?.id]);

  // WHAT: Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || !conversation || isSending) return;
    const msg = input.trim();
    setInput('');
    setIsSending(true);
    try {
      await base44.agents.addMessage(conversation, { role: 'user', content: msg });
    } catch (err) {
      console.error('Send failed:', err);
    } finally {
      setIsSending(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-zinc-500">
        <Loader2 className="w-6 h-6 animate-spin mr-2" />
        Loading consultant...
      </div>
    );
  }

  return (
    <Card className="bg-zinc-900 border-zinc-800 flex flex-col h-[600px]">
      {/* Header */}
      <div className="p-4 border-b border-zinc-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-purple-600/20 flex items-center justify-center">
          <Bot className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h3 className="text-white text-sm font-medium">Distribution Consultant</h3>
          <p className="text-xs text-zinc-500">Indie film marketing & distribution expert</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <Sparkles className="w-10 h-10 text-purple-400/40 mx-auto mb-3" />
            <p className="text-zinc-500 text-sm mb-4">
              Ask me about distribution strategy, marketing tactics, festival submissions,
              or anything about getting your film to market.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                'What festivals should I target?',
                'How do I grow my email list?',
                'Best social media strategy for thrillers?'
              ].map(q => (
                <button
                  key={q}
                  onClick={() => setInput(q)}
                  className="px-3 py-1.5 text-xs bg-zinc-800 text-zinc-400 rounded-full hover:bg-zinc-700 hover:text-zinc-300 transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.filter(m => m.role !== 'system').map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role !== 'user' && (
              <div className="w-7 h-7 rounded-full bg-purple-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-purple-400" />
              </div>
            )}
            <div className={`max-w-[80%] ${msg.role === 'user' ? 'flex flex-col items-end' : ''}`}>
              {msg.content && (
                <div className={`rounded-2xl px-4 py-2.5 ${
                  msg.role === 'user'
                    ? 'bg-purple-600 text-white'
                    : 'bg-zinc-800 border border-zinc-700'
                }`}>
                  {msg.role === 'user' ? (
                    <p className="text-sm">{msg.content}</p>
                  ) : (
                    <div className="prose prose-invert prose-sm max-w-none text-zinc-300">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-zinc-800">
        <form
          onSubmit={(e) => { e.preventDefault(); handleSend(); }}
          className="flex gap-2"
        >
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about distribution, marketing, festivals..."
            className="bg-zinc-800 border-zinc-700 text-white"
            disabled={isSending}
          />
          <Button
            type="submit"
            disabled={!input.trim() || isSending}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </form>
      </div>
    </Card>
  );
}