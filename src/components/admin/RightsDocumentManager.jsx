import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Plus, Trash2, Edit, FileText, Upload, Loader2, 
  ExternalLink, AlertCircle, CheckCircle2, Clock
} from 'lucide-react';

const docTypeLabels = {
  distribution_contract: 'Distribution Contract',
  music_license: 'Music License',
  actor_release: 'Actor Release',
  location_release: 'Location Release',
  chain_of_title: 'Chain of Title',
  insurance: 'Insurance',
  other: 'Other'
};

const statusColors = {
  active: 'bg-green-500/20 text-green-300 border-green-500/30',
  expired: 'bg-red-500/20 text-red-300 border-red-500/30',
  pending_renewal: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
  archived: 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'
};

const statusIcons = {
  active: CheckCircle2,
  expired: AlertCircle,
  pending_renewal: Clock,
  archived: FileText
};

export default function RightsDocumentManager({ documents, channels, onRefresh }) {
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [editingDoc, setEditingDoc] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState('');

  // WHAT: Validates and uploads a rights document file
  // WHY: Enforces file type and size limits before uploading to prevent abuse
  //      Allowed: PDF, DOC, DOCX, XLSX, XLS, CSV, TXT — max 50MB
  const ALLOWED_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
    'text/plain'
  ];
  const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50MB

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check 1: File type against allowlist
    if (!ALLOWED_TYPES.includes(file.type)) {
      alert(`File type "${file.type || 'unknown'}" is not allowed. Please upload PDF, DOC, XLSX, CSV, or TXT files.`);
      e.target.value = '';
      return;
    }

    // Check 2: File size — reject anything over 50MB
    if (file.size > MAX_FILE_SIZE) {
      alert(`File is too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Maximum size is 50MB.`);
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setUploadedFileUrl(file_url);
    setIsUploading(false);
  };

  const handleAddDoc = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const fd = new FormData(e.target);
    await base44.entities.RightsDocument.create({
      document_name: fd.get('document_name'),
      document_type: fd.get('document_type'),
      file_url: uploadedFileUrl || null,
      expiration_date: fd.get('expiration_date') || null,
      related_channel_id: fd.get('related_channel_id') || null,
      status: fd.get('status'),
      notes: fd.get('notes')
    });
    setShowAddDoc(false);
    setUploadedFileUrl('');
    onRefresh();
    setIsSubmitting(false);
  };

  const handleUpdateDoc = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const fd = new FormData(e.target);
    await base44.entities.RightsDocument.update(editingDoc.id, {
      document_name: fd.get('document_name'),
      document_type: fd.get('document_type'),
      file_url: uploadedFileUrl || editingDoc.file_url || null,
      expiration_date: fd.get('expiration_date') || null,
      related_channel_id: fd.get('related_channel_id') || null,
      status: fd.get('status'),
      notes: fd.get('notes')
    });
    setEditingDoc(null);
    setUploadedFileUrl('');
    onRefresh();
    setIsSubmitting(false);
  };

  const handleDeleteDoc = async (id) => {
    if (!confirm('Delete this rights document?')) return;
    await base44.entities.RightsDocument.delete(id);
    onRefresh();
  };

  const DocForm = ({ doc, onSubmit }) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-zinc-400">Document Name *</Label>
          <Input name="document_name" required defaultValue={doc?.document_name} placeholder="e.g., Roku Distribution Agreement" className="bg-zinc-800 border-zinc-700 text-white" />
        </div>
        <div>
          <Label className="text-zinc-400">Document Type *</Label>
          <select name="document_type" required defaultValue={doc?.document_type || 'other'} className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white">
            {Object.entries(docTypeLabels).map(([val, label]) => (
              <option key={val} value={val}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label className="text-zinc-400">Status</Label>
          <select name="status" defaultValue={doc?.status || 'active'} className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white">
            <option value="active">Active</option>
            <option value="expired">Expired</option>
            <option value="pending_renewal">Pending Renewal</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div>
          <Label className="text-zinc-400">Expiration Date</Label>
          <Input name="expiration_date" type="date" defaultValue={doc?.expiration_date} className="bg-zinc-800 border-zinc-700 text-white" />
        </div>
      </div>

      <div>
        <Label className="text-zinc-400">Related Channel</Label>
        <select name="related_channel_id" defaultValue={doc?.related_channel_id || ''} className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white">
          <option value="">None</option>
          {channels.map(ch => (
            <option key={ch.id} value={ch.id}>{ch.channel_name}</option>
          ))}
        </select>
      </div>

      <div>
        <Label className="text-zinc-400">Upload Document</Label>
        <div className="mt-1">
          {(uploadedFileUrl || doc?.file_url) && (
            <div className="flex items-center gap-2 mb-2 p-2 bg-zinc-800/50 rounded-lg">
              <FileText className="w-4 h-4 text-green-400" />
              <span className="text-xs text-zinc-300 truncate flex-1">File attached</span>
              <a href={uploadedFileUrl || doc?.file_url} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300">
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
          <label className="flex items-center gap-2 px-4 py-3 rounded-lg border-2 border-dashed border-zinc-700 hover:border-red-500/50 cursor-pointer transition-colors">
            {isUploading ? <Loader2 className="w-4 h-4 animate-spin text-zinc-400" /> : <Upload className="w-4 h-4 text-zinc-400" />}
            <span className="text-sm text-zinc-400">{isUploading ? 'Uploading...' : 'Choose file (PDF, DOC, etc.)'}</span>
            <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.doc,.docx,.xlsx,.xls,.csv,.txt" />
          </label>
        </div>
      </div>

      <div>
        <Label className="text-zinc-400">Notes</Label>
        <Textarea name="notes" defaultValue={doc?.notes} className="bg-zinc-800 border-zinc-700 text-white h-20" />
      </div>

      <div className="flex gap-2 pt-4">
        <Button type="button" variant="outline" onClick={() => { doc ? setEditingDoc(null) : setShowAddDoc(false); setUploadedFileUrl(''); }} className="flex-1 border-zinc-700 text-zinc-300">
          Cancel
        </Button>
        <Button type="submit" disabled={isSubmitting} className="flex-1 bg-red-600 hover:bg-red-700">
          {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : doc ? 'Update Document' : 'Add Document'}
        </Button>
      </div>
    </form>
  );

  const getChannelName = (channelId) => {
    const ch = channels.find(c => c.id === channelId);
    return ch?.channel_name || null;
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="text-lg text-white font-light">Rights & Legal Documents</h3>
          <p className="text-sm text-zinc-500">Upload and track contracts, releases, and chain of title documents</p>
        </div>
        <Button onClick={() => setShowAddDoc(true)} className="bg-red-600 hover:bg-red-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Document
        </Button>
      </div>

      {documents.length === 0 ? (
        <Card className="bg-zinc-900 border-zinc-800">
          <CardContent className="p-12 text-center">
            <FileText className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
            <p className="text-zinc-500 mb-2">No rights documents uploaded yet</p>
            <p className="text-xs text-zinc-600">Add contracts, releases, and chain of title documents here, or use the AI Assistant tab to extract from uploaded files</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {documents.map(doc => {
            const StatusIcon = statusIcons[doc.status] || FileText;
            const isExpiringSoon = doc.expiration_date && new Date(doc.expiration_date) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) && doc.status === 'active';
            
            return (
              <Card key={doc.id} className="bg-zinc-900 border-zinc-800">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2 flex-wrap">
                        <Badge className={statusColors[doc.status]}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {doc.status?.replace(/_/g, ' ')}
                        </Badge>
                        <Badge variant="outline" className="border-zinc-700 text-zinc-400">
                          {docTypeLabels[doc.document_type] || doc.document_type}
                        </Badge>
                        {isExpiringSoon && (
                          <Badge className="bg-orange-500/20 text-orange-300 border-orange-500/30">
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Expiring Soon
                          </Badge>
                        )}
                      </div>
                      <h4 className="text-white font-medium">{doc.document_name}</h4>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-zinc-400">
                        {doc.expiration_date && (
                          <span>Expires: {new Date(doc.expiration_date).toLocaleDateString()}</span>
                        )}
                        {getChannelName(doc.related_channel_id) && (
                          <span>Channel: {getChannelName(doc.related_channel_id)}</span>
                        )}
                      </div>
                      {doc.notes && <p className="text-xs text-zinc-500 mt-2">{doc.notes}</p>}
                    </div>
                    <div className="flex gap-1 ml-4">
                      {doc.file_url && (
                        <a href={doc.file_url} target="_blank" rel="noopener noreferrer">
                          <Button size="icon" variant="ghost" className="text-blue-400 hover:text-blue-300">
                            <ExternalLink className="w-4 h-4" />
                          </Button>
                        </a>
                      )}
                      <Button size="icon" variant="ghost" onClick={() => { setEditingDoc(doc); setUploadedFileUrl(''); }} className="text-zinc-400 hover:text-white">
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => handleDeleteDoc(doc.id)} className="text-zinc-400 hover:text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={showAddDoc} onOpenChange={setShowAddDoc}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Add Rights Document</DialogTitle>
          </DialogHeader>
          <DocForm onSubmit={handleAddDoc} />
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingDoc} onOpenChange={(open) => { if (!open) { setEditingDoc(null); setUploadedFileUrl(''); } }}>
        <DialogContent className="bg-zinc-900 border-zinc-800 max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Rights Document</DialogTitle>
          </DialogHeader>
          {editingDoc && <DocForm doc={editingDoc} onSubmit={handleUpdateDoc} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}