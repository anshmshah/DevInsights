import React from 'react';
import { useMutation } from '@tanstack/react-query';
import api from '../services/api';
import { Bot, Loader2, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function SelfReview() {
  const navigate = useNavigate();
  
  const selfReviewMutation = useMutation({
    mutationFn: async () => {
      // In a real scenario, this would post the DevInsight AI repo URL
      const res = await api.post('/analysis', { repoUrl: 'https://github.com/your-org/devinsight-ai' });
      return res.data.data;
    },
    onSuccess: (data) => {
      navigate(`/analysis/${data._id}`);
    }
  });

  return (
    <div className="max-w-3xl mx-auto text-center space-y-8 py-12 animate-in fade-in zoom-in duration-500">
      <div className="bg-gradient-to-br from-indigo-600 to-blue-700 p-12 rounded-3xl shadow-2xl text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-10 -mr-10 opacity-10">
          <Bot className="w-64 h-64" />
        </div>
        
        <div className="relative z-10">
          <div className="w-20 h-20 bg-white/20 backdrop-blur-xl rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner border border-white/30">
            <Bot className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-extrabold mb-4 tracking-tight">Review DevInsight AI</h1>
          <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            Trigger a self-evaluation. The platform will analyze its own codebase across architecture, security, and maintainability to ensure it meets our target metrics.
          </p>
          
          <button
            onClick={() => selfReviewMutation.mutate()}
            disabled={selfReviewMutation.isPending}
            className="bg-white text-indigo-600 px-8 py-4 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-xl hover:shadow-2xl disabled:opacity-80 flex items-center gap-3 mx-auto text-lg"
          >
            {selfReviewMutation.isPending ? (
              <><Loader2 className="w-6 h-6 animate-spin text-indigo-600" /> Running Self-Analysis...</>
            ) : (
              <><CheckCircle className="w-6 h-6" /> Start Self-Evaluation</>
            )}
          </button>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="text-3xl font-bold text-slate-800 mb-2">9+/10</div>
          <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Target Architecture</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="text-3xl font-bold text-slate-800 mb-2">8.5+/10</div>
          <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Target Security</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="text-3xl font-bold text-slate-800 mb-2">85-90</div>
          <div className="text-sm font-medium text-slate-500 uppercase tracking-wider">Target Final Score</div>
        </div>
      </div>
    </div>
  );
}
