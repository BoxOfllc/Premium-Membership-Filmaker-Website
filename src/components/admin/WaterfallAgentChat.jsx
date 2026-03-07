import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Send, Upload, FileText, Loader2, Bot, User, 
  Plus, Trash2, RotateCcw, MessageSquare
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const [expandedTools, setExpandedTools] = useState({});

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="h-8 w-8 rounded-lg bg-red-600/20 flex items-center justify-center mt-0.5 flex-shrink-0">
          <Bot className="h-4 w-4 text-red-400" />
        </div>
      )}
      <div className={`max-w-[85%] ${isUser ? 'flex flex-col items-end' : ''}`}>
        {message.content && (
          <div className={`rounded-2xl px-4 py-2.5 ${
            isUser 
              ? 'bg-zinc-700 text-white' 
              : 'bg-zinc-800 border border-zinc-700 text-zinc-200'
          }`}>
            {isUser ? (
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
            ) : (
              <ReactMarkdown className="text-sm prose prose-sm prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                {message.content}
              </ReactMarkdown>
            )}
          </div>
        )}

        {message.file_urls?.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-2">
            {message.file_urls.map((url, i) => (
              <Badge key={i} variant="outline" className="border-zinc-600 text-zinc-300 text-xs">
                <FileText className="w-3 h-3 mr-1" />
                Uploaded file
              </Badge>
            ))}
          </div>
        )}

        {message.tool_calls?.length > 0 && (
          <div className="mt-2 space-y-1">
            {message.tool_calls.map((tc, idx) => {
              const isExpanded = expandedTools[idx];
              const name = (tc.name || '').split('.').pop().toLowerCase();
              const isRunning = tc.status === 'running' || tc.status === 'in_progress';
              const isError = tc.results && /error|failed/i.test(typeof tc.results === 'string' ? tc.results : JSON.stringify(tc.results));

              return (
                <button
                  key={idx}
                  onClick={() => setExpandedTools(prev => ({ ...prev, [idx]: !prev[idx] }))}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-zinc-700 bg-zinc-800/50 hover:bg-zinc-800 text-xs transition-all w-full text-left"
                >
                  {isRunning ? (
                    <Loader2 className="h-3 w-3 text-zinc-400 animate-spin" />
                  ) : isError ? (
                    <span className="h-3 w-3 text-red-400">✕</span>
                  ) : (
                    <span className="h-3 w-3 text-green-400">✓</span>
                  )}
                  <span className="text-zinc-300">{name}</span>
                  {isRunning && <span className="text-zinc-500">Running...</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>
      {isUser && (
        <div className="h-8 w-8 rounded-lg bg-zinc-700 flex items-center justify-center mt-0.5 flex-shrink-0">
          <User className="h-4 w-4 text-zinc-300" />
        </div>
      )}
    </div>
  );
}

export default function WaterfallAgentChat() {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileUrls, setUploadedFileUrls] = useState([]);
  const messagesEndRef = useRef(null);
  const fileInputRef = useRef(null);

  const AGENT_NAME = 'waterfall_manager_agent';

  useEffect(() => {
    loadConversations();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!activeConversation) return;

    const unsubscribe = base44.agents.subscribeToConversation(activeConversation.id, (data) => {
      setMessages(data.messages || []);
    });

    return () => unsubscribe();
  }, [activeConversation?.id]);

  const loadConversations = async () => {
    const convos = await base44.agents.listConversations({ agent_name: AGENT_NAME });
    setConversations(convos || []);
  };

  const startNewConversation = async () => {
    const convo = await base44.agents.createConversation({
      agent_name: AGENT_NAME,
      metadata: {
        name: `W&R Session — ${new Date().toLocaleDateString()}`,
        description: 'Waterfall & Rights Management session'
      }
    });
    setActiveConversation(convo);
    setMessages([]);
    await loadConversations();
  };

  const openConversation = async (convo) => {
    const full = await base44.agents.getConversation(convo.id);
    setActiveConversation(full);
    setMessages(full.messages || []);
  };

  const handleFileUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setIsUploading(true);
    const urls = [];

    for (const file of files) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      urls.push(file_url);
    }

    setUploadedFileUrls(prev => [...prev, ...urls]);
    setIsUploading(false);
    fileInputRef.current.value = '';
  };

  const sendMessage = async () => {
    const content = inputText.trim();
    if (!content && uploadedFileUrls.length === 0) return;
    if (!activeConversation) return;

    setIsSending(true);

    const messagePayload = { role: 'user', content: content || 'Please analyze the uploaded file(s).' };
    if (uploadedFileUrls.length > 0) {
      messagePayload.file_urls = uploadedFileUrls;
    }

    setInputText('');
    setUploadedFileUrls([]);

    await base44.agents.addMessage(activeConversation, messagePayload);
    setIsSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // Conversation list view
  if (!activeConversation) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg text-white font-light">AI Waterfall Assistant</h3>
            <p className="text-sm text-zinc-500">Upload documents to extract waterfall tiers, channels, and rights data</p>
          </div>
          <Button onClick={startNewConversation} className="bg-red-600 hover:bg-red-700">
            <Plus className="w-4 h-4 mr-2" />
            New Session
          </Button>
        </div>

        {conversations.length === 0 ? (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="p-12 text-center">
              <Bot className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
              <p className="text-zinc-500 mb-2">No sessions yet</p>
              <p className="text-xs text-zinc-600">Start a new session to upload documents and extract waterfall data</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {conversations.map((convo) => (
              <Card
                key={convo.id}
                className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 cursor-pointer transition-colors"
                onClick={() => openConversation(convo)}
              >
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-red-400" />
                    <div>
                      <p className="text-white text-sm font-medium">
                        {convo.metadata?.name || 'Untitled Session'}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {new Date(convo.created_date).toLocaleString()}
                      </p>
                    </div>
                  </div>
                  <Badge variant="outline" className="border-zinc-700 text-zinc-400 text-xs">
                    {convo.messages?.length || 0} messages
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Active chat view
  return (
    <div className="flex flex-col h-[calc(100vh-400px)] min-h-[500px]">
      {/* Chat header */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setActiveConversation(null); loadConversations(); }}
            className="text-zinc-400 hover:text-white"
          >
            ← Back
          </Button>
          <div>
            <p className="text-white text-sm font-medium">
              {activeConversation.metadata?.name || 'Chat Session'}
            </p>
            <p className="text-xs text-zinc-500">Upload PDFs, Excel, or CSV files to extract data</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={startNewConversation}
          className="text-zinc-400 hover:text-white"
        >
          <RotateCcw className="w-4 h-4 mr-1" />
          New
        </Button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4">
        {messages.length === 0 && (
          <div className="text-center py-8">
            <Bot className="w-10 h-10 text-zinc-700 mx-auto mb-3" />
            <p className="text-zinc-400 text-sm mb-6">Upload a document or ask a question about your waterfall</p>
            
            {/* Prominent upload zone */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mx-auto mb-6 flex flex-col items-center gap-3 px-8 py-6 rounded-xl border-2 border-dashed border-zinc-700 hover:border-red-500/50 hover:bg-zinc-800/50 transition-all cursor-pointer group w-full max-w-md"
            >
              <div className="w-12 h-12 rounded-full bg-red-600/20 flex items-center justify-center group-hover:bg-red-600/30 transition-colors">
                <Upload className="w-6 h-6 text-red-400" />
              </div>
              <div>
                <p className="text-white text-sm font-medium">Upload Document to Analyze</p>
                <p className="text-zinc-500 text-xs mt-1">PDF, Excel, CSV, or Word — extract waterfall tiers, channels & rights data</p>
              </div>
            </button>

            <p className="text-zinc-600 text-xs mb-3">Or try a quick question:</p>
            <div className="flex flex-wrap justify-center gap-2">
              {[
                'Show me all waterfall tiers',
                'What are my current obligations?',
                'List distribution channels'
              ].map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => { setInputText(suggestion); }}
                  className="px-3 py-1.5 rounded-full border border-zinc-700 text-xs text-zinc-400 hover:text-white hover:border-zinc-600 transition-colors"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <MessageBubble key={i} message={msg} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* File upload preview */}
      {uploadedFileUrls.length > 0 && (
        <div className="flex flex-wrap gap-2 pb-2">
          {uploadedFileUrls.map((url, i) => (
            <Badge key={i} className="bg-zinc-800 border-zinc-700 text-zinc-300">
              <FileText className="w-3 h-3 mr-1" />
              File {i + 1}
              <button
                onClick={() => setUploadedFileUrls(prev => prev.filter((_, idx) => idx !== i))}
                className="ml-2 text-zinc-500 hover:text-red-400"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </Badge>
          ))}
        </div>
      )}

      {/* Input area */}
      <div className="border-t border-zinc-800 pt-4">
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept=".pdf,.xlsx,.xls,.csv,.docx,.doc"
            multiple
            className="hidden"
          />
          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="border-zinc-700 text-zinc-400 hover:text-white hover:border-red-500/50 flex-shrink-0 gap-2"
            title="Upload document"
          >
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
            <span className="hidden sm:inline text-xs">Upload</span>
          </Button>
          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your waterfall or upload a document..."
            className="bg-zinc-800 border-zinc-700 text-white flex-1"
            disabled={isSending}
          />
          <Button
            onClick={sendMessage}
            disabled={isSending || (!inputText.trim() && uploadedFileUrls.length === 0)}
            className="bg-red-600 hover:bg-red-700 flex-shrink-0"
          >
            {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </div>
    </div>
  );
}