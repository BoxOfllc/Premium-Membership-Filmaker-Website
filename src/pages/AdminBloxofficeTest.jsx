import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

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
        error: error.message || 'Failed to run diagnostics'
      });
    } finally {
      setTesting(false);
    }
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
                <h1 className="text-2xl font-light text-white">BLOXoffice Connection Diagnostics</h1>
                <p className="text-zinc-500 text-sm mt-1">Test and troubleshoot your BLOXoffice API connection</p>
              </div>
            </div>
            <Button 
              onClick={runTest} 
              disabled={testing}
              className="bg-red-600 hover:bg-red-700"
            >
              {testing ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Run Diagnostics
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {!results ? (
          <Card className="bg-zinc-900 border-zinc-800">
            <CardContent className="py-12 text-center">
              <AlertTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
              <p className="text-zinc-400">Click "Run Diagnostics" to test your BLOXoffice connection</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* Status Card */}
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  {results.success ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-500" />
                  )}
                  Connection Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                {results.error && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-4">
                    <p className="text-red-300 text-sm font-medium">Error: {results.error}</p>
                  </div>
                )}
                {results.diagnostics && (
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-2 border-b border-zinc-800">
                      <span className="text-zinc-400">API Key Configured:</span>
                      <span className={results.diagnostics.apiKeyExists ? 'text-green-400' : 'text-red-400'}>
                        {results.diagnostics.apiKeyExists ? 'Yes' : 'No'}
                      </span>
                    </div>
                    {results.diagnostics.apiKeyExists && (
                      <>
                        <div className="flex justify-between py-2 border-b border-zinc-800">
                          <span className="text-zinc-400">API Key Length:</span>
                          <span className="text-white">{results.diagnostics.apiKeyLength} characters</span>
                        </div>
                        <div className="flex justify-between py-2 border-b border-zinc-800">
                          <span className="text-zinc-400">API Key Preview:</span>
                          <span className="text-white font-mono text-xs">{results.diagnostics.apiKeyPrefix}</span>
                        </div>
                      </>
                    )}
                    <div className="flex justify-between py-2">
                      <span className="text-zinc-400">Test Time:</span>
                      <span className="text-white">{new Date(results.diagnostics.timestamp).toLocaleString()}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Endpoint Tests */}
            {results.endpointTests && (
              <Card className="bg-zinc-900 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-white">Endpoint Test Results</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {results.endpointTests.map((test, index) => (
                      <div key={index} className="bg-zinc-800/50 rounded-lg p-4 border border-zinc-700">
                        <div className="flex items-center justify-between mb-2">
                          <code className="text-xs text-blue-400">{test.endpoint}</code>
                          {test.status && (
                            <span className={`text-xs px-2 py-1 rounded ${
                              test.status === 200 ? 'bg-green-500/20 text-green-300' :
                              test.status >= 400 ? 'bg-red-500/20 text-red-300' :
                              'bg-yellow-500/20 text-yellow-300'
                            }`}>
                              {test.status} {test.statusText}
                            </span>
                          )}
                          {test.error && (
                            <span className="text-xs px-2 py-1 rounded bg-red-500/20 text-red-300">
                              Error
                            </span>
                          )}
                        </div>
                        {test.error && (
                          <p className="text-xs text-red-400 mt-2">{test.error}</p>
                        )}
                        {test.bodyPreview && (
                          <details className="mt-2">
                            <summary className="text-xs text-zinc-400 cursor-pointer hover:text-white">
                              View Response
                            </summary>
                            <pre className="mt-2 text-xs text-zinc-300 bg-zinc-900 p-2 rounded overflow-x-auto">
                              {test.bodyPreview}
                            </pre>
                          </details>
                        )}
                      </div>
                    ))}
                  </div>
                  {results.recommendation && (
                    <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                      <p className="text-sm text-blue-300">
                        💡 {results.recommendation}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Instructions */}
            <Card className="bg-zinc-900 border-zinc-800">
              <CardHeader>
                <CardTitle className="text-white">What to Ask BLOXoffice</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 text-sm text-zinc-300">
                  <p>Share these test results with BLOXoffice support and ask:</p>
                  <ol className="list-decimal list-inside space-y-2 ml-2">
                    <li>What is the correct API endpoint URL for filmmaker analytics?</li>
                    <li>What authentication method should be used (Bearer token, X-API-Key header, etc.)?</li>
                    <li>Is my API key active and properly configured?</li>
                    <li>What is the expected request/response format?</li>
                    <li>Are there any IP restrictions or rate limits affecting my requests?</li>
                  </ol>
                  <div className="mt-4 p-3 bg-zinc-800 rounded-lg">
                    <p className="text-xs text-zinc-400 mb-2">Test results you can share:</p>
                    <pre className="text-xs text-zinc-300 overflow-x-auto">
                      {JSON.stringify(results, null, 2)}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}