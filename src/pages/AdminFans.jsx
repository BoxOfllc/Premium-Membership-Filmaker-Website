import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { 
  ArrowLeft, UserPlus, Trash2, Mail, Download,
  Search, Filter, Loader2, Upload
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export default function AdminFans() {
  const [fans, setFans] = useState([]);
  const [filteredFans, setFilteredFans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [importStatus, setImportStatus] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');

  useEffect(() => {
    checkAuth();
    loadFans();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [fans, searchTerm, filterLevel]);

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

  const loadFans = async () => {
    try {
      const data = await base44.entities.Fan.list('-created_date');
      setFans(data);
    } catch (error) {
      console.error('Error loading fans:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...fans];

    if (searchTerm) {
      filtered = filtered.filter(f => 
        f.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        f.name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (filterLevel !== 'all') {
      filtered = filtered.filter(f => f.patron_level === filterLevel);
    }

    setFilteredFans(filtered);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    try {
      await base44.entities.Fan.create({
        email: formData.get('email').toLowerCase(),
        name: formData.get('name') || null,
        source: formData.get('source'),
        patron_level: formData.get('patron_level'),
        notes: formData.get('notes') || null,
        is_subscribed: true
      });

      setShowAdd(false);
      loadFans();
      e.target.reset();
    } catch (error) {
      console.error('Error adding fan:', error);
      alert('Error adding fan');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remove this fan from your list?')) return;
    
    try {
      await base44.entities.Fan.delete(id);
      loadFans();
    } catch (error) {
      console.error('Error deleting:', error);
    }
  };

  const exportCSV = () => {
    const csv = [
      ['Email', 'Name', 'Source', 'Patron Level', 'Subscribed', 'Created Date'],
      ...filteredFans.map(f => [
        f.email,
        f.name || '',
        f.source || '',
        f.patron_level || '',
        f.is_subscribed ? 'Yes' : 'No',
        new Date(f.created_date).toLocaleDateString()
      ])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fans-export-${Date.now()}.csv`;
    a.click();
  };

  const handleImport = async (e) => {
    e.preventDefault();
    const file = e.target.querySelector('input[type="file"]').files[0];
    if (!file) return;

    setIsImporting(true);
    setImportStatus(null);

    try {
      // Upload file
      const { file_url } = await base44.integrations.Core.UploadFile({ file });

      // Extract data using AI
      const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
        file_url,
        json_schema: {
          type: "array",
          items: {
            type: "object",
            properties: {
              email: { type: "string" },
              name: { type: "string" },
              source: { type: "string" },
              patron_level: { type: "string" },
              notes: { type: "string" }
            },
            required: ["email"]
          }
        }
      });

      if (result.status === 'error') {
        setImportStatus({ type: 'error', message: result.details });
        return;
      }

      // Bulk create fans
      const fansToImport = result.output.map(fan => ({
        email: fan.email?.toLowerCase(),
        name: fan.name || null,
        source: fan.source || 'other',
        patron_level: fan.patron_level || 'subscriber',
        notes: fan.notes || null,
        is_subscribed: true
      }));

      await base44.entities.Fan.bulkCreate(fansToImport);

      setImportStatus({ 
        type: 'success', 
        message: `Successfully imported ${fansToImport.length} fans!` 
      });
      
      loadFans();
      setTimeout(() => {
        setShowImport(false);
        setImportStatus(null);
      }, 2000);
    } catch (error) {
      setImportStatus({ 
        type: 'error', 
        message: error.message || 'Failed to import fans' 
      });
    } finally {
      setIsImporting(false);
    }
  };

  const patronLevelColors = {
    subscriber: 'bg-zinc-700 text-zinc-200',
    supporter: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    patron: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    executive_producer: 'bg-amber-500/20 text-amber-300 border-amber-500/30'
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
                <h1 className="text-2xl font-light text-white">Fan Manager</h1>
                <p className="text-zinc-500 text-sm mt-1">{filteredFans.length} fans • {filteredFans.filter(f => f.is_subscribed).length} subscribed</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={exportCSV} className="border-zinc-700 text-zinc-300">
                <Download className="w-4 h-4 mr-2" />
                Export CSV
              </Button>
              <Dialog open={showImport} onOpenChange={setShowImport}>
                <DialogTrigger asChild>
                  <Button variant="outline" className="border-zinc-700 text-zinc-300">
                    <Upload className="w-4 h-4 mr-2" />
                    Import CSV
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800">
                  <DialogHeader>
                    <DialogTitle className="text-white">Import Fans from CSV</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleImport} className="space-y-4">
                    <div>
                      <Label className="text-zinc-400">CSV File</Label>
                      <Input 
                        type="file" 
                        accept=".csv" 
                        required
                        className="bg-zinc-800 border-zinc-700 text-white file:bg-zinc-700 file:text-white file:border-0 file:mr-4"
                      />
                      <p className="text-xs text-zinc-500 mt-2">
                        CSV should include columns: email (required), name, source, patron_level, notes
                      </p>
                    </div>
                    {importStatus && (
                      <div className={`p-3 rounded-lg text-sm ${
                        importStatus.type === 'success' 
                          ? 'bg-green-500/20 text-green-300 border border-green-500/30' 
                          : 'bg-red-500/20 text-red-300 border border-red-500/30'
                      }`}>
                        {importStatus.message}
                      </div>
                    )}
                    <Button 
                      type="submit" 
                      className="w-full bg-red-600 hover:bg-red-700"
                      disabled={isImporting}
                    >
                      {isImporting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Importing...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Import Fans
                        </>
                      )}
                    </Button>
                  </form>
                </DialogContent>
              </Dialog>
              <Dialog open={showAdd} onOpenChange={setShowAdd}>
                <DialogTrigger asChild>
                  <Button className="bg-red-600 hover:bg-red-700">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Add Fan
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-900 border-zinc-800">
                  <DialogHeader>
                    <DialogTitle className="text-white">Add New Fan</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleAdd} className="space-y-4">
                    <div>
                      <Label htmlFor="email" className="text-zinc-400">Email *</Label>
                      <Input id="email" name="email" type="email" required className="bg-zinc-800 border-zinc-700 text-white" />
                    </div>
                    <div>
                      <Label htmlFor="name" className="text-zinc-400">Name</Label>
                      <Input id="name" name="name" className="bg-zinc-800 border-zinc-700 text-white" />
                    </div>
                    <div>
                      <Label htmlFor="source" className="text-zinc-400">Source</Label>
                      <select 
                        name="source" 
                        defaultValue="website"
                        className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                      >
                        <option value="development">Development</option>
                        <option value="preproduction">Preproduction</option>
                        <option value="crowdfunding">Crowdfunding</option>
                        <option value="website">Website</option>
                        <option value="screening">Screening</option>
                        <option value="social_media">Social Media</option>
                        <option value="referral">Referral</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="patron_level" className="text-zinc-400">Patron Level</Label>
                      <select 
                        name="patron_level" 
                        defaultValue="subscriber"
                        className="flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white"
                      >
                        <option value="subscriber">Subscriber</option>
                        <option value="supporter">Supporter</option>
                        <option value="patron">Patron</option>
                        <option value="executive_producer">Executive Producer</option>
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="notes" className="text-zinc-400">Notes</Label>
                      <Input id="notes" name="notes" className="bg-zinc-800 border-zinc-700 text-white" />
                    </div>
                    <Button type="submit" className="w-full bg-red-600 hover:bg-red-700">Add Fan</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-zinc-800 bg-zinc-900/50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <Input
                placeholder="Search by email or name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <Select value={filterLevel} onValueChange={setFilterLevel}>
              <SelectTrigger className="w-48 bg-zinc-800 border-zinc-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="subscriber">Subscribers</SelectItem>
                <SelectItem value="supporter">Supporters</SelectItem>
                <SelectItem value="patron">Patrons</SelectItem>
                <SelectItem value="executive_producer">Executive Producers</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {isLoading ? (
          <div className="text-center text-zinc-500 py-12">Loading...</div>
        ) : (
          <div className="rounded-lg border border-zinc-800 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-zinc-900 border-zinc-800">
                  <TableHead className="text-zinc-400">Email</TableHead>
                  <TableHead className="text-zinc-400">Name</TableHead>
                  <TableHead className="text-zinc-400">Level</TableHead>
                  <TableHead className="text-zinc-400">Source</TableHead>
                  <TableHead className="text-zinc-400">Status</TableHead>
                  <TableHead className="text-zinc-400">Added</TableHead>
                  <TableHead className="text-zinc-400"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredFans.map((fan) => (
                  <TableRow key={fan.id} className="border-zinc-800">
                    <TableCell className="text-white">{fan.email}</TableCell>
                    <TableCell className="text-zinc-400">{fan.name || '-'}</TableCell>
                    <TableCell>
                      <Badge className={patronLevelColors[fan.patron_level] || 'bg-zinc-700'}>
                        {fan.patron_level?.replace(/_/g, ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-zinc-400 capitalize">{fan.source?.replace(/_/g, ' ')}</TableCell>
                    <TableCell>
                      {fan.is_subscribed ? (
                        <Badge className="bg-green-500/20 text-green-300 border-green-500/30">Subscribed</Badge>
                      ) : (
                        <Badge variant="outline" className="border-zinc-700 text-zinc-500">Unsubscribed</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-zinc-400 text-sm">{new Date(fan.created_date).toLocaleDateString()}</TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDelete(fan.id)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}