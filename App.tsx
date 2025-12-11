import React, { useState } from 'react';
import { LayoutDashboard, MessagesSquare, RefreshCcw, Loader2 } from 'lucide-react';
import FileUpload from './components/FileUpload';
import AnalysisView from './components/AnalysisView';
import Chat from './components/Chat';
import { UploadedFile, AnalysisResult, ChatMessage } from './types';
import { analyzeDocument, askFollowUp } from './services/geminiService';

const App: React.FC = () => {
  const [file, setFile] = useState<UploadedFile | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [refineInstruction, setRefineInstruction] = useState('');
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat'>('dashboard');

  const processFile = async (uploadedFile: UploadedFile, instruction?: string) => {
    setIsLoading(true);
    setFile(uploadedFile);
    
    // Reset state for new file
    if (!instruction) {
        setResult(null);
        setChatMessages([]);
    }

    try {
      const data = await analyzeDocument(uploadedFile, instruction);
      setResult(data);
      setActiveTab('dashboard');
    } catch (error) {
      console.error("Analysis failed", error);
      alert("Analysis failed. Please check your API key and file format.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRefine = () => {
    if (file && refineInstruction) {
      processFile(file, refineInstruction);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!result) return;
    
    const userMsg: ChatMessage = { role: 'user', text };
    setChatMessages(prev => [...prev, userMsg]);
    
    // Prepare history for API
    const history = chatMessages.map(msg => ({
        role: msg.role,
        parts: [{ text: msg.text }]
    }));

    // Create context from previous analysis
    const context = `
      Current Document Analysis Summary:
      - Manager Summary: ${result.summary_manager.join(' ')}
      - Key Issues: ${result.issues.map(i => i.text).join(', ')}
      - Opportunities: ${result.opportunities.map(o => o.text).join(', ')}
      - Numeric Highlights: ${JSON.stringify(result.numeric_highlights)}
    `;

    try {
        // Optimistic UI update handled by Chat component loading state
        const responseText = await askFollowUp(context, history, text);
        const modelMsg: ChatMessage = { role: 'model', text: responseText };
        setChatMessages(prev => [...prev, modelMsg]);
    } catch (error) {
        setChatMessages(prev => [...prev, { role: 'model', text: "Sorry, I encountered an error answering that.", isError: true }]);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 to-violet-600">
                Sporami AI
              </span>
              <span className="ml-2 text-xs font-semibold px-2 py-0.5 bg-slate-100 text-slate-600 rounded-full border border-slate-200">
                PREMIUM
              </span>
            </div>
            {/* API Key Warning for Demo */}
            {!process.env.API_KEY && (
               <div className="hidden md:flex text-xs text-amber-600 bg-amber-50 px-3 py-1 rounded-full border border-amber-200">
                  ⚠️ No API Key in environment. Demo mode (Analysis will fail).
               </div>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!result && !isLoading && (
          <div className="text-center py-20 animate-fade-in">
            <h1 className="text-4xl font-extrabold text-slate-900 mb-4 tracking-tight">
              Turn Documents into <br/>
              <span className="text-indigo-600">Executive Strategy</span>
            </h1>
            <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
              Upload monthly reports, invoices, CSVs, or contracts. Sporami's Gemini 3 Pro engine extracts actionable SOPs, issues, and opportunities instantly.
            </p>
            <FileUpload onFileProcessed={(f) => processFile(f)} isLoading={isLoading} />
          </div>
        )}

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-32 animate-pulse">
            <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
            <h2 className="text-xl font-semibold text-slate-700">Analyzing Document Structure...</h2>
            <p className="text-slate-500 mt-2">Extracting insights with Gemini 3 Pro</p>
          </div>
        )}

        {result && (
            <>
                {/* Control Bar */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center mb-8 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
                    <div className="flex gap-2">
                        <button 
                            onClick={() => setActiveTab('dashboard')}
                            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                        >
                            <LayoutDashboard className="w-4 h-4" /> Dashboard
                        </button>
                        <button 
                            onClick={() => setActiveTab('chat')}
                             className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'chat' ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}
                        >
                            <MessagesSquare className="w-4 h-4" /> Follow-up Chat
                        </button>
                    </div>

                    <div className="flex gap-2 w-full md:w-auto">
                         <input 
                            type="text" 
                            placeholder="Refine (e.g., 'Focus on financial risks')" 
                            className="flex-1 md:w-64 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-indigo-500"
                            value={refineInstruction}
                            onChange={(e) => setRefineInstruction(e.target.value)}
                         />
                         <button 
                            onClick={handleRefine}
                            disabled={isLoading || !refineInstruction}
                            className="px-3 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 disabled:opacity-50 transition-colors"
                         >
                            <RefreshCcw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
                         </button>
                         {file && (
                             <button 
                                onClick={() => {setResult(null); setFile(null);}} 
                                className="px-3 py-2 text-sm text-slate-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                             >
                                 Clear
                             </button>
                         )}
                    </div>
                </div>

                {/* Content Area */}
                <div className="min-h-[600px]">
                    {activeTab === 'dashboard' ? (
                        <AnalysisView result={result} />
                    ) : (
                        <Chat 
                            messages={chatMessages} 
                            onSendMessage={handleSendMessage} 
                            isLoading={isLoading} 
                        />
                    )}
                </div>
            </>
        )}
      </main>
    </div>
  );
};

export default App;
