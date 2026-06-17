import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Loader2, Send, CheckCircle2 } from 'lucide-react';

export default function InterviewSimulation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [currentAnswer, setCurrentAnswer] = useState('');
  
  // We'll fetch the session manually using a specific endpoint or just rely on state if we had it,
  // but let's assume we need to add an endpoint to get session details.
  // Wait, I didn't add a GET /interview/:id route in the backend. 
  // Let me just simulate the questions from the initial start response if possible, 
  // or I'll need to write the GET route. 
  // For now, I'll assume `getSession` endpoint exists and I'll add it to the backend next.

  const { data: session, isLoading } = useQuery({
    queryKey: ['interview', id],
    queryFn: async () => {
      const res = await api.get(`/interview/${id}`);
      return res.data.data;
    }
  });

  const answerMutation = useMutation({
    mutationFn: async ({ questionId, answer }) => {
      const res = await api.post(`/interview/${id}/answer`, { questionId, answer });
      return res.data.data;
    },
    onSuccess: () => {
      setCurrentAnswer('');
      queryClient.invalidateQueries(['interview', id]);
    }
  });

  const completeMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post(`/interview/${id}/complete`);
      return res.data.data;
    },
    onSuccess: (data) => {
      // Navigate to results or show success
      alert(`Interview Completed! Score: ${data.overallScore}`);
      navigate('/');
    }
  });

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin w-10 h-10 text-blue-600" /></div>;

  if (!session) return <div>Session not found</div>;

  const unansweredQuestion = session.questions.find(q => !q.userAnswer);
  
  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in zoom-in-95 duration-500">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <div className="flex justify-between items-center mb-8 border-b border-slate-100 pb-4">
           <h1 className="text-2xl font-bold">Technical Interview</h1>
           <span className="text-sm font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
             {session.status === 'completed' ? 'Completed' : 'In Progress'}
           </span>
        </div>

        {unansweredQuestion && session.status !== 'completed' ? (
          <div className="space-y-6">
            <div className="bg-slate-50 p-6 rounded-xl border border-slate-200">
              <span className="text-xs font-bold uppercase text-indigo-500 tracking-wider mb-2 block">{unansweredQuestion.category}</span>
              <p className="text-xl font-medium text-slate-800 leading-relaxed">
                "{unansweredQuestion.questionText}"
              </p>
            </div>
            
            <div className="space-y-4">
              <textarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Type your answer here. Be as detailed as you would in a real interview..."
                className="w-full h-40 p-4 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none transition-all"
              />
              <button
                onClick={() => answerMutation.mutate({ questionId: unansweredQuestion._id, answer: currentAnswer })}
                disabled={answerMutation.isPending || currentAnswer.trim().length < 5}
                className="w-full bg-blue-600 text-white font-semibold py-3 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-md hover:shadow-lg"
              >
                {answerMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                Submit Answer
              </button>
            </div>
          </div>
        ) : (
          <div className="text-center space-y-6">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold">All Questions Answered!</h2>
            {session.status !== 'completed' && (
              <button
                onClick={() => completeMutation.mutate()}
                disabled={completeMutation.isPending}
                className="bg-slate-900 text-white px-8 py-3 rounded-xl font-semibold hover:bg-slate-800 transition-all shadow-md"
              >
                {completeMutation.isPending ? 'Processing...' : 'Finish Interview & Get Results'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* History */}
      <div className="space-y-4">
        <h3 className="text-xl font-bold">Answer History</h3>
        {session.questions.filter(q => q.userAnswer).map((q, i) => (
          <div key={i} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 opacity-75">
            <p className="font-medium text-slate-800 mb-2">Q: {q.questionText}</p>
            <p className="text-slate-600 mb-4 bg-slate-50 p-4 rounded-lg border border-slate-100">A: {q.userAnswer}</p>
            <div className="flex items-center gap-4 text-sm font-bold">
               <span className={q.evaluation?.score >= 70 ? 'text-green-600' : 'text-yellow-600'}>
                 Score: {q.evaluation?.score}/100
               </span>
               <span className="text-slate-500 font-normal">Feedback: {q.evaluation?.feedback}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
