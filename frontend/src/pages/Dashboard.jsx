import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, Loader2, GitBranch, Shield, BarChart2 } from 'lucide-react';

export default function Dashboard() {
  const [repoUrl, setRepoUrl] = useState('');
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: projects, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: async () => {
      const res = await api.get('/analysis/projects');
      return res.data.data;
    }
  });

  const analyzeMutation = useMutation({
    mutationFn: async (url) => {
      const res = await api.post('/analysis', { repoUrl: url });
      return res.data.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['projects']);
      navigate(`/analysis/${data._id}`);
    }
  });

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (!repoUrl) return;
    analyzeMutation.mutate(repoUrl);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Analyze Repository</h1>
        <p className="text-slate-500 mb-6">Enter a GitHub repository URL to generate a comprehensive engineering review.</p>
        
        <form onSubmit={handleAnalyze} className="flex gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <GitBranch className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="url"
              required
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="block w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg transition-all"
              placeholder="https://github.com/owner/repository"
            />
          </div>
          <button
            type="submit"
            disabled={analyzeMutation.isPending}
            className="bg-blue-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-700 transition-all shadow-md hover:shadow-lg disabled:opacity-70 flex items-center gap-2"
          >
            {analyzeMutation.isPending ? (
              <><Loader2 className="h-5 w-5 animate-spin" /> Analyzing...</>
            ) : (
              <><Search className="h-5 w-5" /> Analyze</>
            )}
          </button>
        </form>
        {analyzeMutation.isError && (
          <p className="text-red-500 mt-4 text-sm bg-red-50 p-3 rounded-lg border border-red-100">
            {analyzeMutation.error.response?.data?.error || 'Analysis failed. Please check the URL and try again.'}
          </p>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-bold text-slate-900 mb-6">Recent Projects</h2>
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
          </div>
        ) : projects?.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 border-dashed">
            <p className="text-slate-500">No projects analyzed yet. Submit a repository above to get started.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.map((project) => (
              <div key={project._id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow group cursor-pointer" onClick={() => navigate(`/analysis/${project._id}`)}>
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-bold text-lg text-slate-900 truncate group-hover:text-blue-600 transition-colors">
                      {project.name}
                    </h3>
                    <p className="text-sm text-slate-500 truncate mt-1">
                      {project.description || 'No description provided'}
                    </p>
                  </div>
                  <GitBranch className="h-6 w-6 text-slate-400 group-hover:text-blue-500 transition-colors" />
                </div>
                
                <div className="flex items-center gap-4 text-sm text-slate-600 border-t border-slate-100 pt-4 mt-4">
                  <div className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                    {project.languages[0] || 'Unknown'}
                  </div>
                  <div className="flex items-center gap-1">
                    <Shield className="h-4 w-4" />
                    {project.commits} commits
                  </div>
                  <div className="flex items-center gap-1">
                    <BarChart2 className="h-4 w-4" />
                    {project.stars} stars
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
