
import React, { useState, useEffect, useRef } from 'react';
import { AnalysisStatus, SecurityReport, Message } from './types';
import { analyzeSecurityCode, chatWithSecurityAI } from './services/geminiService';
import { Icons, COLORS } from './constants';
import NetworkGraph from './components/NetworkGraph';
import ThreatChart from './components/ThreatChart';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analyzer' | 'chat'>('dashboard');
  const [code, setCode] = useState<string>(`import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score

# Load dataset
data = pd.read_csv('network_data.csv')

# Preprocessing
X = data.drop('label', axis=1)
y = data['label']

# Split data
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2)

# Train model
model = RandomForestClassifier()
model.fit(X_train, y_train)

# Test model
predictions = model.predict(X_test)
print("Accuracy:", accuracy_score(y_test, predictions))`);

  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [report, setReport] = useState<SecurityReport | null>(null);
  
  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Hello! I am your AI Security Analyst. How can I help you today?' }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleAnalyze = async () => {
    if (!code.trim()) return;
    setStatus(AnalysisStatus.ANALYZING);
    try {
      const result = await analyzeSecurityCode(code);
      setReport(result);
      setStatus(AnalysisStatus.COMPLETED);
    } catch (err) {
      console.error(err);
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', content: chatInput } as Message;
    setMessages(prev => [...prev, userMsg]);
    setChatInput('');
    setIsTyping(true);

    const context = report ? `Current Code Analysis Summary: ${report.summary}` : undefined;
    const response = await chatWithSecurityAI(chatInput, context);
    
    setMessages(prev => [...prev, { role: 'assistant', content: response || 'No response.' }]);
    setIsTyping(false);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="flex flex-col min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-gray-950 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Icons.Shield />
          </div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">
            NetGuard AI Analyst
          </h1>
        </div>
        <nav className="flex items-center gap-1">
          {[
            { id: 'dashboard', label: 'Monitoring', icon: <Icons.Activity /> },
            { id: 'analyzer', label: 'Code Auditor', icon: <Icons.Code /> },
            { id: 'chat', label: 'Assistant', icon: <Icons.Brain /> }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                activeTab === tab.id 
                  ? 'bg-blue-600/10 text-blue-400' 
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              {tab.icon}
              <span className="text-sm font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>
      </header>

      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <NetworkGraph />
              </div>
              <div className="space-y-6">
                <ThreatChart />
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <h3 className="text-gray-300 font-medium mb-4 flex items-center justify-between">
                    Security Events
                    <span className="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full border border-red-500/30">
                      3 Alerts
                    </span>
                  </h3>
                  <div className="space-y-3">
                    {[
                      { type: 'DDoS Attempt', time: '2m ago', severity: 'High' },
                      { type: 'Port Scan', time: '14m ago', severity: 'Medium' },
                      { type: 'Unauthorized Login', time: '1h ago', severity: 'Critical' },
                    ].map((event, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-gray-950 rounded-lg border border-gray-800/50">
                        <div>
                          <p className="text-sm font-medium text-white">{event.type}</p>
                          <p className="text-xs text-gray-500">{event.time}</p>
                        </div>
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
                          event.severity === 'Critical' ? 'bg-red-600' : 
                          event.severity === 'High' ? 'bg-orange-600' : 'bg-yellow-600'
                        }`}>
                          {event.severity}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[
                { label: 'Active Sessions', val: '1,248', color: 'text-blue-400' },
                { label: 'Avg Latency', val: '24ms', color: 'text-emerald-400' },
                { label: 'Packet Loss', val: '0.02%', color: 'text-emerald-400' },
                { label: 'Uptime', val: '99.99%', color: 'text-indigo-400' },
              ].map((stat, i) => (
                <div key={i} className="bg-gray-900 border border-gray-800 p-4 rounded-xl">
                  <p className="text-gray-500 text-xs font-medium uppercase tracking-wider">{stat.label}</p>
                  <p className={`text-2xl font-bold mt-1 ${stat.color}`}>{stat.val}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analyzer' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
            <div className="flex flex-col gap-4">
              <div className="flex-1 relative border border-gray-800 rounded-xl overflow-hidden bg-[#0a0c10]">
                <div className="absolute top-0 left-0 right-0 bg-gray-900 border-b border-gray-800 px-4 py-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icons.Terminal />
                    <span className="text-xs text-gray-400 font-medium">network_security_audit.py</span>
                  </div>
                  <button 
                    onClick={() => setCode('')}
                    className="text-[10px] text-gray-500 hover:text-white uppercase font-bold"
                  >
                    Clear
                  </button>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="w-full h-full pt-12 p-4 bg-transparent outline-none code-font text-sm text-blue-100 resize-none"
                  placeholder="Paste your ML/Network code here..."
                />
              </div>
              <button
                onClick={handleAnalyze}
                disabled={status === AnalysisStatus.ANALYZING}
                className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-blue-900/20 flex items-center justify-center gap-2"
              >
                {status === AnalysisStatus.ANALYZING ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing with Gemini...
                  </>
                ) : (
                  <>
                    <Icons.Brain />
                    Run AI Security Audit
                  </>
                )}
              </button>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-y-auto p-6">
              {!report && status === AnalysisStatus.IDLE && (
                <div className="h-full flex flex-col items-center justify-center text-center opacity-50">
                  <Icons.Code />
                  <p className="mt-4 text-gray-400">Analysis results will appear here after execution.</p>
                </div>
              )}

              {status === AnalysisStatus.ANALYZING && (
                <div className="space-y-4 animate-pulse">
                  <div className="h-6 bg-gray-800 rounded w-1/3"></div>
                  <div className="h-24 bg-gray-800 rounded"></div>
                  <div className="h-24 bg-gray-800 rounded"></div>
                  <div className="h-24 bg-gray-800 rounded"></div>
                </div>
              )}

              {report && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold">Audit Results</h2>
                    <div className="flex items-center gap-2">
                       <span className="text-xs text-gray-500">Threat Index:</span>
                       <span className={`text-lg font-black ${report.threatLevel > 50 ? 'text-red-500' : 'text-emerald-500'}`}>
                         {report.threatLevel}/100
                       </span>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-950 rounded-lg border border-gray-800">
                    <h4 className="text-xs font-bold text-blue-400 uppercase mb-2">Executive Summary</h4>
                    <p className="text-sm text-gray-300 leading-relaxed">{report.summary}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-red-400 uppercase mb-3 flex items-center gap-2">
                      <Icons.AlertTriangle />
                      Vulnerabilities Found
                    </h4>
                    <div className="space-y-3">
                      {report.vulnerabilities.map((v, i) => (
                        <div key={i} className="p-4 bg-red-500/5 border border-red-500/20 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-bold text-red-200">{v.type}</span>
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                              v.severity === 'Critical' ? 'bg-red-600' : 'bg-orange-600'
                            }`}>
                              {v.severity}
                            </span>
                          </div>
                          <p className="text-xs text-gray-400 mb-2">{v.description}</p>
                          <div className="text-[10px] code-font bg-black/40 p-2 rounded text-emerald-400">
                            Fix: {v.fix}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-bold text-emerald-400 uppercase mb-3">Optimization Tips</h4>
                    <ul className="space-y-2">
                      {report.optimizationTips.map((tip, i) => (
                        <li key={i} className="text-sm text-gray-400 flex gap-2">
                          <span className="text-emerald-500">•</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="max-w-4xl mx-auto h-[calc(100vh-200px)] flex flex-col bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-4 bg-gray-950 border-b border-gray-800 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
                <Icons.Brain />
              </div>
              <div>
                <p className="text-sm font-bold">CyberSec GPT</p>
                <p className="text-[10px] text-emerald-500 flex items-center gap-1">
                   <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse"></span>
                   Expert Mode Enabled
                </p>
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-4 rounded-2xl text-sm ${
                    m.role === 'user' 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-800 text-gray-200'
                  }`}>
                    {m.content}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-800 p-4 rounded-2xl flex gap-1">
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce"></span>
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.2s]"></span>
                    <span className="w-1.5 h-1.5 bg-gray-500 rounded-full animate-bounce [animation-delay:0.4s]"></span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="p-4 bg-gray-950 border-t border-gray-800">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Ask a security question or paste a code snippet..."
                  className="w-full bg-gray-900 border border-gray-800 text-sm p-4 pr-12 rounded-xl focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button 
                  onClick={handleSendMessage}
                  disabled={isTyping}
                  className="absolute right-3 p-2 text-blue-400 hover:text-blue-300 disabled:opacity-50"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                </button>
              </div>
              <p className="text-[10px] text-gray-600 text-center mt-3 uppercase tracking-widest font-bold">
                Powered by Gemini 3.0 Pro • Internal Secure Session
              </p>
            </div>
          </div>
        )}
      </main>
      
      <footer className="px-6 py-4 border-t border-gray-900 bg-gray-950/50 flex items-center justify-between text-[10px] text-gray-600 font-bold uppercase tracking-widest">
        <div>&copy; 2025 NETGUARD AI SYSTEMS</div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> API Status: Optimal</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span> AI Core: Online</span>
        </div>
      </footer>
    </div>
  );
};

export default App;
