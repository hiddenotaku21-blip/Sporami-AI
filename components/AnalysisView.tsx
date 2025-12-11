import React from 'react';
import { AnalysisResult } from '../types';
import { CheckCircle2, AlertTriangle, TrendingUp, BookOpen, BarChart3, Download, Copy } from 'lucide-react';

interface AnalysisViewProps {
  result: AnalysisResult;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result }) => {
  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    alert('Analysis JSON copied to clipboard!');
  };

  const downloadJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(result, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "sporami_analysis.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header Actions */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center gap-2">
            <div className={`text-2xl font-bold ${result.confidence_score > 80 ? 'text-green-600' : 'text-amber-500'}`}>
                {result.confidence_score}%
            </div>
            <div className="text-sm text-slate-500 font-medium uppercase tracking-wider">Confidence Score</div>
        </div>
        <div className="flex gap-2">
            <button onClick={copyToClipboard} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                <Copy className="w-4 h-4" /> Copy JSON
            </button>
            <button onClick={downloadJson} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <Download className="w-4 h-4" /> Export
            </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Manager Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-4">
            <CheckCircle2 className="w-5 h-5 text-indigo-500" />
            Manager Summary
          </h3>
          <ul className="space-y-3">
            {result.summary_manager.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-slate-600">
                <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0" />
                <span className="leading-relaxed">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* CEO Summary */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-4">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            CEO Brief
          </h3>
          <p className="text-slate-600 leading-relaxed text-justify">
            {result.summary_ceo}
          </p>
        </div>
      </div>

      {/* Numeric Highlights */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-xl shadow-lg p-6 text-white">
          <h3 className="text-sm font-medium text-slate-300 uppercase tracking-wider mb-4">Key Metrics</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {result.numeric_highlights.map((highlight, idx) => (
                <div key={idx} className="p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                    <div className="text-xs text-slate-300 mb-1">{highlight.label}</div>
                    <div className="text-xl font-bold text-white truncate">{highlight.value}</div>
                </div>
            ))}
            {result.numeric_highlights.length === 0 && (
                <div className="col-span-4 text-slate-400 text-sm italic">No specific numeric metrics detected.</div>
            )}
          </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Issues */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-red-50/50 flex justify-between items-center">
            <h3 className="flex items-center gap-2 text-lg font-semibold text-red-700">
              <AlertTriangle className="w-5 h-5" />
              Critical Issues
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {result.issues.map((issue, idx) => (
              <div key={idx} className="p-4 hover:bg-slate-50 transition-colors group">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-slate-800">{issue.text}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    issue.severity === 'High' ? 'bg-red-100 text-red-700' :
                    issue.severity === 'Medium' ? 'bg-amber-100 text-amber-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>{issue.severity}</span>
                </div>
                <div className="text-xs text-slate-400 italic mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    "{issue.provenance}"
                </div>
              </div>
            ))}
             {result.issues.length === 0 && <div className="p-6 text-slate-400 text-center">No major issues found.</div>}
          </div>
        </div>

        {/* Opportunities */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 bg-green-50/50">
             <h3 className="flex items-center gap-2 text-lg font-semibold text-green-700">
              <TrendingUp className="w-5 h-5" />
              Opportunities
            </h3>
          </div>
          <div className="divide-y divide-slate-100">
            {result.opportunities.map((opp, idx) => (
              <div key={idx} className="p-4 hover:bg-slate-50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium text-slate-800">{opp.text}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                    opp.impact === 'High' ? 'bg-green-100 text-green-700' :
                    opp.impact === 'Medium' ? 'bg-blue-100 text-blue-700' :
                    'bg-slate-100 text-slate-600'
                  }`}>{opp.impact} Impact</span>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: `${opp.confidence}%` }}></div>
                    </div>
                    <span className="text-xs text-slate-500 font-medium">{opp.confidence}% Conf.</span>
                </div>
              </div>
            ))}
            {result.opportunities.length === 0 && <div className="p-6 text-slate-400 text-center">No clear opportunities identified.</div>}
          </div>
        </div>
      </div>

      {/* SOP */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="flex items-center gap-2 text-lg font-semibold text-slate-800 mb-6">
            <BookOpen className="w-5 h-5 text-indigo-500" />
            6-Step Execution SOP
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {result.sop.map((step) => (
                <div key={step.step} className="relative p-5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white hover:shadow-md transition-all">
                    <div className="absolute -top-3 -left-3 w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
                        {step.step}
                    </div>
                    <div className="mt-2 mb-3 font-medium text-slate-800 leading-snug h-12 overflow-hidden text-ellipsis line-clamp-2">
                        {step.description}
                    </div>
                    <div className="flex justify-between items-end text-xs border-t border-slate-200 pt-3 mt-auto">
                        <div>
                            <div className="text-slate-400 uppercase tracking-tighter text-[10px]">Owner</div>
                            <div className="font-semibold text-slate-600">{step.owner_role}</div>
                        </div>
                        <div className="text-right">
                             <div className="text-slate-400 uppercase tracking-tighter text-[10px]">Due</div>
                            <div className="text-indigo-600 font-medium">{step.due_timeline}</div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;