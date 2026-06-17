import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Loader2, ShieldAlert, Cpu, BarChart3, MessageSquare, PlayCircle } from 'lucide-react';

export default function AnalysisView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: analysis, isLoading } = useQuery({
    queryKey: ['analysis', id],
    queryFn: async () => {
      const res = await api.get(`/analysis/${id}`);
      return res.data.data;
    }
  });

  const interviewMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/interview/start', { projectId: analysis.project._id });
      return res.data.data;
    },
    onSuccess: (data) => {
      navigate(`/interview/${data._id}`);
    }
  });

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-slate-500 font-medium animate-pulse">Loading analysis results...</p>
      </div>
    );
  }

  if (!analysis) return <div className="text-center text-red-500">Analysis not found</div>;

  const { scores, benchmark, project, securityFindings, patternDetection, aiFeedback } = analysis;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{project.name}</h1>
          <p className="text-slate-500">{project.description || 'DevInsight AI Analysis Report'}</p>
          <div className="flex items-center gap-4 mt-4 text-sm font-medium">
             <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full">{benchmark.category}</span>
             <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full">{benchmark.percentileRanking}</span>
          </div>
        </div>
        <div className="text-right">
          <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-br from-blue-600 to-indigo-600">
            {scores.finalEngineeringScore}
            <span className="text-2xl text-slate-400">/100</span>
          </div>
          <p className="text-sm font-bold text-slate-500 uppercase tracking-widest mt-2">Final Score</p>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {['overview', 'architecture', 'security', 'ai-feedback'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 rounded-xl font-semibold capitalize transition-all whitespace-nowrap ${
              activeTab === tab 
                ? 'bg-blue-600 text-white shadow-md' 
                : 'bg-white text-slate-600 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {tab.replace('-', ' ')}
          </button>
        ))}
        <button
          onClick={() => interviewMutation.mutate()}
          disabled={interviewMutation.isPending}
          className="ml-auto flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all"
        >
          {interviewMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <PlayCircle className="w-5 h-5" />}
          Start Interview
        </button>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8 min-h-[400px]">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
             <ScoreCard title="Architecture" score={scores.architecture} icon={<Cpu />} />
             <ScoreCard title="Security" score={scores.security} icon={<ShieldAlert />} />
             <ScoreCard title="Maintainability" score={scores.maintainability} icon={<BarChart3 />} />
             <ScoreCard title="Prod Readiness" score={scores.productionReadiness} icon={<MessageSquare />} />
          </div>
        )}

        {activeTab === 'architecture' && (
          <div className="space-y-6">
             <h2 className="text-2xl font-bold">Architecture Pattern</h2>
             <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
                <p className="text-lg font-medium text-slate-800">Detected: {patternDetection.pattern}</p>
                <p className="text-slate-500 mt-1">Confidence: {patternDetection.confidenceScore}%</p>
             </div>
             <h3 className="text-xl font-bold mt-8">AI Architect Feedback</h3>
             <div className="prose max-w-none text-slate-700">
               {aiFeedback.architect?.feedback}
               <h4 className="font-bold mt-4">Action Items</h4>
               <ul className="list-disc pl-5">
                 {aiFeedback.architect?.actionItems?.map((item, i) => <li key={i}>{item}</li>)}
               </ul>
             </div>
          </div>
        )}

        {activeTab === 'security' && (
          <div className="space-y-6">
             <h2 className="text-2xl font-bold flex items-center gap-2"><ShieldAlert className="text-red-500" /> Security Audit</h2>
             {securityFindings?.findings?.length === 0 ? (
                <div className="bg-green-50 text-green-700 p-6 rounded-xl border border-green-200 font-medium">No critical security vulnerabilities found.</div>
             ) : (
                <div className="space-y-4">
                  {securityFindings?.findings?.map((finding, i) => (
                    <div key={i} className="bg-red-50 border border-red-100 p-5 rounded-xl">
                      <div className="flex justify-between items-start mb-2">
                         <h4 className="font-bold text-red-800">{finding.issue}</h4>
                         <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded font-bold uppercase">{finding.risk}</span>
                      </div>
                      <p className="text-red-600 text-sm">Recommendation: {finding.recommendation}</p>
                    </div>
                  ))}
                </div>
             )}
          </div>
        )}

        {activeTab === 'ai-feedback' && (
          <div className="space-y-8">
             <div>
               <h2 className="text-2xl font-bold mb-4">Recruiter Agent</h2>
               <p className="text-slate-700">{aiFeedback.recruiter?.feedback}</p>
             </div>
             <hr className="border-slate-100" />
             <div>
               <h2 className="text-2xl font-bold mb-4">Senior Engineer Agent</h2>
               <p className="text-slate-700">{aiFeedback.seniorEngineer?.feedback}</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ScoreCard({ title, score, icon }) {
  let color = 'text-green-500';
  if (score < 60) color = 'text-red-500';
  else if (score < 80) color = 'text-yellow-500';

  return (
    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100 flex flex-col items-center justify-center text-center">
      <div className={`mb-4 ${color}`}>{icon}</div>
      <div className={`text-4xl font-black mb-2 ${color}`}>{score}</div>
      <div className="text-sm font-bold text-slate-500 uppercase tracking-wider">{title}</div>
    </div>
  );
}
