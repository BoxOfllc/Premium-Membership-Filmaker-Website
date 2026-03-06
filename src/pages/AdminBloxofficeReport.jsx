import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, CheckCircle2, Copy, FileText, Bug, Trash2, Clock, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import BLOXofficeIssueReport from '../components/admin/BLOXofficeIssueReport';
import BugReportsList from '../components/admin/BugReportsList';

export default function AdminBloxofficeReport() {
  const [activeTab, setActiveTab] = useState('issues');

  return (
    <div className="min-h-screen bg-zinc-950">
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
                <h1 className="text-2xl font-light text-white flex items-center gap-2">
                  <FileText className="w-6 h-6 text-red-500" />
                  Dev Reports & Bug Tracking
                </h1>
                <p className="text-zinc-500 text-sm mt-1">API issue tracking and user-submitted bug reports</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-12">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-zinc-900 border border-zinc-800 mb-8">
            <TabsTrigger value="issues" className="data-[state=active]:bg-zinc-800">
              <AlertTriangle className="w-4 h-4 mr-2" />
              BLOXoffice API Issues
            </TabsTrigger>
            <TabsTrigger value="bugs" className="data-[state=active]:bg-zinc-800">
              <Bug className="w-4 h-4 mr-2" />
              Bug Reports
            </TabsTrigger>
          </TabsList>

          <TabsContent value="issues">
            <BLOXofficeIssueReport />
          </TabsContent>

          <TabsContent value="bugs">
            <BugReportsList />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}