import React, { useState, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import html2canvas from 'html2canvas';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Camera, Upload, X, Send, Loader2 } from 'lucide-react';
import { toast } from "sonner";

export default function BugReportDialog({ open, onOpenChange, clientName }) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [screenshot, setScreenshot] = useState(null);
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    userEmail: '',
    page: window.location.pathname,
    userAgent: navigator.userAgent
  });

  const BUG_REPORT_EMAIL = 'independentlogisticsservices@gmail.com';

  const captureScreenshot = async () => {
    try {
      toast.info('Capturing screenshot...');
      const canvas = await html2canvas(document.body, {
        scrollY: -window.scrollY,
        scrollX: -window.scrollX,
        windowWidth: document.documentElement.scrollWidth,
        windowHeight: document.documentElement.scrollHeight,
        useCORS: true,
        allowTaint: true
      });
      
      const screenshotDataUrl = canvas.toDataURL('image/png');
      setScreenshot(screenshotDataUrl);
      toast.success('Screenshot captured');
    } catch (error) {
      console.error('Screenshot failed:', error);
      toast.error('Failed to capture screenshot');
    }
  };

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (files.length + selectedFiles.length > 3) {
      toast.error('Maximum 3 files allowed');
      return;
    }
    setFiles([...files, ...selectedFiles]);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const removeScreenshot = () => {
    setScreenshot(null);
  };

  const uploadFile = async (file) => {
    try {
      const { file_url } = await base44.integrations.Core.UploadFile({ file });
      return file_url;
    } catch (error) {
      console.error('File upload failed:', error);
      return null;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title || !formData.description) {
      toast.error('Please fill in required fields');
      return;
    }

    setIsSubmitting(true);
    
    try {
      // Upload screenshot if exists
      let screenshotUrl = null;
      if (screenshot) {
        toast.info('Uploading screenshot...');
        const blob = await fetch(screenshot).then(r => r.blob());
        const screenshotFile = new File([blob], 'screenshot.png', { type: 'image/png' });
        screenshotUrl = await uploadFile(screenshotFile);
      }

      // Upload additional files
      const fileUrls = [];
      if (files.length > 0) {
        toast.info('Uploading files...');
        for (const file of files) {
          const url = await uploadFile(file);
          if (url) fileUrls.push(url);
        }
      }

      // Save bug report to local database
      toast.info('Saving bug report...');
      await base44.entities.BugReport.create({
        title: formData.title,
        description: formData.description,
        reporter_email: formData.userEmail || null,
        page: formData.page,
        user_agent: formData.userAgent,
        screenshot_url: screenshotUrl,
        attachment_urls: fileUrls,
        status: 'new',
        priority: 'medium'
      });

      // Send email notification
      toast.info('Sending email notification...');
      const emailBody = `
        <h2>New Bug Report: ${formData.title}</h2>
        <p><strong>App:</strong> ${clientName}</p>
        <p><strong>Page:</strong> ${formData.page}</p>
        <p><strong>Reporter:</strong> ${formData.userEmail || 'Anonymous'}</p>
        <p><strong>Browser:</strong> ${formData.userAgent}</p>
        <hr />
        <h3>Description</h3>
        <p>${formData.description.replace(/\n/g, '<br />')}</p>
        ${screenshotUrl ? `<h3>Screenshot</h3><p><a href="${screenshotUrl}">View Screenshot</a></p>` : ''}
        ${fileUrls.length > 0 ? `<h3>Attachments</h3><ul>${fileUrls.map(u => `<li><a href="${u}">${u}</a></li>`).join('')}</ul>` : ''}
        <hr />
        <p><em>Submitted: ${new Date().toLocaleString()}</em></p>
        <p><em>View all bug reports in the admin dashboard at /AdminBloxofficeReport</em></p>
      `;

      try {
        await base44.integrations.Core.SendEmail({
          to: BUG_REPORT_EMAIL,
          subject: `[Bug Report] ${formData.title} — ${clientName}`,
          body: emailBody
        });
      } catch (emailErr) {
        console.warn('Email notification failed, but bug report was saved:', emailErr);
      }

      toast.success('Bug report submitted successfully!');
      
      // Reset form
      setFormData({
        title: '',
        description: '',
        userEmail: '',
        page: window.location.pathname,
        userAgent: navigator.userAgent
      });
      setScreenshot(null);
      setFiles([]);
      onOpenChange(false);
      
    } catch (error) {
      console.error('Bug report submission failed:', error);
      toast.error('Failed to submit bug report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Report a Bug</DialogTitle>
          <DialogDescription className="text-slate-600">
            Help us improve {clientName} by reporting issues you encounter
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          {/* Title */}
          <div>
            <Label htmlFor="title" className="text-slate-700">
              Bug Title <span className="text-red-500">*</span>
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Brief description of the issue"
              required
              className="mt-1"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-slate-700">
              Description <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Detailed description of the bug, steps to reproduce, expected vs actual behavior..."
              required
              rows={5}
              className="mt-1"
            />
          </div>

          {/* Email (optional) */}
          <div>
            <Label htmlFor="email" className="text-slate-700">
              Your Email (optional)
            </Label>
            <Input
              id="email"
              type="email"
              value={formData.userEmail}
              onChange={(e) => setFormData({ ...formData, userEmail: e.target.value })}
              placeholder="your@email.com (for follow-up)"
              className="mt-1"
            />
          </div>

          {/* Page Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-slate-700">Current Page</Label>
              <Input value={formData.page} disabled className="mt-1 bg-slate-50" />
            </div>
            <div>
              <Label className="text-slate-700">Browser</Label>
              <Input 
                value={navigator.userAgent.split(' ').slice(-2).join(' ')} 
                disabled 
                className="mt-1 bg-slate-50" 
              />
            </div>
          </div>

          {/* Screenshot Section */}
          <div className="space-y-3">
            <Label className="text-slate-700">Screenshot</Label>
            {screenshot ? (
              <div className="relative border-2 border-slate-200 rounded-lg overflow-hidden">
                <img src={screenshot} alt="Screenshot" className="w-full h-auto" />
                <Button
                  type="button"
                  variant="destructive"
                  size="icon"
                  onClick={removeScreenshot}
                  className="absolute top-2 right-2"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={captureScreenshot}
                className="w-full border-dashed border-2 h-24 hover:bg-slate-50"
              >
                <Camera className="w-5 h-5 mr-2" />
                Capture Screenshot
              </Button>
            )}
          </div>

          {/* File Upload Section */}
          <div className="space-y-3">
            <Label className="text-slate-700">
              Attachments (Max 3 files)
            </Label>
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              multiple
              accept="image/*,.pdf,.doc,.docx,.txt"
              className="hidden"
            />
            {files.length > 0 && (
              <div className="space-y-2">
                {files.map((file, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200"
                  >
                    <div className="flex items-center gap-3">
                      <Upload className="w-4 h-4 text-slate-500" />
                      <span className="text-sm text-slate-700">{file.name}</span>
                      <span className="text-xs text-slate-500">
                        ({(file.size / 1024).toFixed(1)} KB)
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFile(index)}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
            {files.length < 3 && (
              <Button
                type="button"
                variant="outline"
                onClick={() => fileInputRef.current?.click()}
                className="w-full border-dashed border-2 h-16 hover:bg-slate-50"
              >
                <Upload className="w-5 h-5 mr-2" />
                Upload Files
              </Button>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Submit Report
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}