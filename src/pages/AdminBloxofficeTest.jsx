import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, CheckCircle, XCircle, AlertTriangle, Loader2 } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function AdminBloxofficeTest() {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState(null);

  const runTest = async () => {
    setTesting(true);
    try {
      const response = await base44.functions.invoke('testBloxofficeConnection');
      setResults(response.data);
    } catch (error) {
      setResults({
        success: false,
        error: error.message || 'Failed to run diagnostics',
        tests: []
      });
    } finally {
      setTesting(false);
    }
  };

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
                <h1 className="text-2xl font-light text-white">BLOXoffice Connection Diagnostics</h1>
                <p className="text-zinc-500 text-sm mt-1">Test API status, analytics, and movie data endpoints</p>
              </div>
            </div>
            <Button onClick={runTest} disabled={testing} className="bg-red-600 hover:bg-red-700">
              {testing ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Testing...</>
              ) : (
                <><RefreshCw className="w-4 h-4 mr-2" />Run Diagnostics</>
              )}
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-12">
        {!results ? (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="py-12 text-center">
              <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <p className="text-zinc-400">Click "Run Diagnostics" to test your BLOXoffice connection</p>
              <p className="text-zinc-600 text-sm mt-2">Tests: API Status health check, Revenue Analytics, Movie Data API</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Summary */}
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  {results.success ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  {results.summary || (results.success ? 'All Tests Passed' : 'Some Tests Failed')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {results.error && !results.tests?.length && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-4">
                    <p className="text-red-300 text-sm">{results.error}</p>
                  </div>
                )}
                {results.diagnostics && (
                  <div className="space-y-2 text-sm">
                    {[
                      { label: 'Environment', value: results.diagnostics.environment?.toUpperCase() || 'Unknown' },
                      { label: 'API Key Configured', value: results.diagnostics.apiKeyExists ? 'Yes' : 'No', color: results.diagnostics.apiKeyExists ? 'text-green-400' : 'text-red-400' },
                      { label: 'API Key Length', value: `${results.diagnostics.apiKeyLength} chars` },
                      { label: 'API Key Preview', value: results.diagnostics.apiKeyPrefix, mono: true },
                      { label: 'Movie ID', value: results.diagnostics.movieId || 'Not set', color: results.diagnostics.movieIdExists ? '' : 'text-red-400' },
                      { label: 'Test Time', value: new Date(results.diagnostics.timestamp).toLocaleString() },
                    ].map((row, i) => (
                      <div key={i} className="flex justify-between py-2 border-b border-zinc-800 last:border-0">
                        <span className="text-zinc-400">{row.label}</span>
                        <span className={`${row.color || 'text-white'} ${row.mono ? 'font-mono text-xs' : ''}`}>{row.value}</span>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Test Results */}
            {results.tests && results.tests.length > 0 && (
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white">Endpoint Test Results</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {results.tests.map((test, i) => (
                    <div key={i} className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          {test.success ? (
                            <CheckCircle className="w-4 h-4 text-green-400" />
                          ) : (
                            <XCircle className="w-4 h-4 text-red-400" />
                          )}
                          <span className="text-white text-sm font-medium">{test.name}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {test.status && (
                            <Badge className={
                              test.status === 200 ? 'bg-green-500/20 text-green-300' :
                              test.status >= 400 ? 'bg-red-500/20 text-red-300' :
                              'bg-amber-500/20 text-amber-300'
                            }>
                              HTTP {test.status}
                            </Badge>
                          )}
                          {test.isJson !== undefined && (
                            <Badge className={test.isJson ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'}>
                              {test.isJson ? 'JSON' : 'Non-JSON'}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <code className="text-xs text-blue-400">{test.endpoint}</code>
                      {test.error && (
                        <p className="text-xs text-red-400 mt-2">{test.error}</p>
                      )}
                      {test.data && (
                        <details className="mt-2">
                          <summary className="text-xs text-zinc-400 cursor-pointer hover:text-white">View Details</summary>
                          <pre className="mt-2 text-xs text-zinc-300 bg-zinc-900 p-2 rounded overflow-x-auto">
                            {typeof test.data === 'object' ? JSON.stringify(test.data, null, 2) : test.data}
                          </pre>
                        </details>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Raw Results */}
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white text-sm">Full Diagnostic Output</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-xs text-zinc-300 overflow-x-auto bg-zinc-950 p-4 rounded-lg">
                  {JSON.stringify(results, null, 2)}
                </pre>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}