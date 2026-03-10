import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, Mail, Send, Loader2, Eye, Trash2, Plus
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import ReactQuill from 'react-quill';

export default function AdminNewsletters() {
  const [newsletters, setNewsletters] = useState([]);
  const [fans, setFans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showCompose, setShowCompose] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendProgress, setSendProgress] = useState({ sent: 0, total: 0 });
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');


  useEffect(() => {
    checkAuth();
    loadData();
  }, []);

  const checkAuth = async () => {
    try {
      const user = await base44.auth.me();
      if (!user || user.role !== 'admin') {
        await base44.auth.redirectToLogin(window.location.href);
      }
    } catch (error) {
      await base44.auth.redirectToLogin(window.location.href);
    }
  };

  const loadData = async () => {
    try {
      const [newslettersData, fansData] = await Promise.all([
        base44.entities.Newsletter.list('-created_date'),
        base44.entities.Fan.filter({ is_subscribed: true })
      ]);
      setNewsletters(newslettersData);
      setFans(fansData);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCompose = async (e) => {
    e.preventDefault();
    if (!subject || !content) return;

    setIsSending(true);

    try {
      // Create newsletter record
      const newsletter = await base44.entities.Newsletter.create({
        subject,
        content,
        status: 'sent',
        sent_count: fans.length,
        sent_date: new Date().toISOString()
      });

      // WHAT: Send emails in batches of 10 with concurrency limiting
      // WHY: Sending all at once can overwhelm the email API and cause timeouts
      //      Promise.allSettled ensures one failure doesn't stop the whole batch
      const BATCH_SIZE = 10;
      let sentCount = 0;
      let failedCount = 0;
      setSendProgress({ sent: 0, total: fans.length });

      for (let i = 0; i < fans.length; i += BATCH_SIZE) {
        const batch = fans.slice(i, i + BATCH_SIZE);
        const results = await Promise.allSettled(
          batch.map(fan => 
            base44.integrations.Core.SendEmail({
              from_name: 'Seed of Doubt',
              to: fan.email,
              subject: subject,
              body: content
            })
          )
        );

        // Count successes/failures in this batch
        results.forEach((result, idx) => {
          if (result.status === 'fulfilled') {
            sentCount++;
          } else {
            failedCount++;
            console.error(`Failed to send to ${batch[idx].email}:`, result.reason);
          }
        });
        setSendProgress({ sent: sentCount, total: fans.length });

        // Update fan records for this batch (non-blocking)
        Promise.allSettled(
          batch.map(fan =>
            base44.entities.Fan.update(fan.id, {
              last_email_sent: new Date().toISOString()
            })
          )
        );
      }

      // Update newsletter with actual sent count
      await base44.entities.Newsletter.update(newsletter.id, {
        sent_count: sentCount
      });

      alert(`Newsletter sent! ${sentCount} delivered, ${failedCount} failed.`);
      setShowCompose(false);
      setSubject('');
      setContent('');
      loadData();
    } catch (error) {
      console.error('Error sending newsletter:', error);
      alert('Error sending newsletter');
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this newsletter?')) return;
    
    try {
      await base44.entities.Newsletter.delete(id);
      loadData();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const statusColors = {
    draft: 'bg-zinc-700 text-zinc-300',
    scheduled: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    sent: 'bg-green-500/20 text-green-300 border-green-500/30'
  };

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Header */}
      <div className="border-b border-zinc-800 bg-black">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link to="/AdminDashboard">
                <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div>
                <h1 className="text-2xl font-light text-white">Newsletter Manager</h1>
                <p className="text-zinc-500 text-sm mt-1">{fans.length} subscribed fans</p>
              </div>
            </div>
            <Dialog open={showCompose} onOpenChange={setShowCompose}>
              <DialogTrigger asChild>
                <Button className="bg-red-600 hover:bg-red-700">
                  <Mail className="w-4 h-4 mr-2" />
                  Compose Newsletter
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-zinc-900 border-zinc-800 max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle className="text-white">Compose Newsletter</DialogTitle>
                  <p className="text-zinc-500 text-sm">Will be sent to {fans.length} subscribed fans</p>
                </DialogHeader>
                <form onSubmit={handleCompose} className="space-y-4">
                  <div>
                    <Label htmlFor="subject" className="text-zinc-400">Subject Line</Label>
                    <Input
                      id="subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      required
                      placeholder="e.g., Seed of Doubt - Now Available on BLOXoffice!"
                      className="bg-zinc-800 border-zinc-700 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-zinc-400 mb-2 block">Email Content</Label>
                    <div className="bg-white rounded-lg">
                      <ReactQuill
                        value={content}
                        onChange={setContent}
                        theme="snow"
                        modules={{
                          toolbar: [
                            [{ 'header': [1, 2, 3, false] }],
                            ['bold', 'italic', 'underline'],
                            ['link', 'image'],
                            [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                            ['clean']
                          ]
                        }}
                        style={{ minHeight: '300px' }}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => setShowCompose(false)} className="border-zinc-700 text-zinc-300">
                      Cancel
                    </Button>
                    <Button type="submit" disabled={isSending || !subject || !content} className="bg-red-600 hover:bg-red-700">
                      {isSending ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Sending ({sendProgress.sent}/{sendProgress.total})...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Send to {fans.length} Fans
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">Loading...</div>
        ) : newsletters.length === 0 ? (
          <div className="text-center py-12">
            <Mail className="w-16 h-16 text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-500 mb-4">No newsletters sent yet</p>
            <p className="text-zinc-600 text-sm">Start connecting with your {fans.length} subscribed fans</p>
          </div>
        ) : (
          <div className="space-y-4">
            {newsletters.map((newsletter) => (
              <Card key={newsletter.id} className="bg-zinc-900 border-zinc-800">
                <CardHeader className="pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-lg text-white font-medium">{newsletter.subject}</h3>
                        <Badge className={statusColors[newsletter.status]}>
                          {newsletter.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-zinc-500">
                        <span>Sent to {newsletter.sent_count} fans</span>
                        {newsletter.sent_date && (
                          <span>• {new Date(newsletter.sent_date).toLocaleString()}</span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(newsletter.id)}
                      className="text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div 
                    className="text-sm text-zinc-400 line-clamp-3"
                    dangerouslySetInnerHTML={{ __html: newsletter.content }}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}