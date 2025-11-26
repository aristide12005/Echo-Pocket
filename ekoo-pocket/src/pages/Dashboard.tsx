import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Pocket } from '../lib/supabase';
import { Plus, MessageSquare, DollarSign, Clock, CheckCircle } from 'lucide-react';

export default function Dashboard() {
  const { profile } = useAuth();
  const [pockets, setPockets] = useState<Pocket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPockets();
  }, [profile]);

  const loadPockets = async () => {
    if (!profile) return;

    try {
      let query = supabase.from('pockets').select('*');

      if (profile.user_type === 'business') {
        query = query.eq('business_id', profile.id);
      } else {
        query = query.eq('assigned_creator_id', profile.id);
      }

      const { data } = await query.order('created_at', { ascending: false });
      setPockets(data || []);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-accent-500 dark:text-accent-300';
      case 'in_progress': return 'text-semantic-warning';
      case 'completed': return 'text-semantic-success';
      case 'cancelled': return 'text-semantic-error';
      default: return 'text-neutral-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'in_progress': return Clock;
      case 'completed': return CheckCircle;
      default: return MessageSquare;
    }
  };

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold mb-2">
            Welcome back, {profile?.username}
          </h1>
          <p className="text-neutral-500">
            {profile?.user_type === 'business' 
              ? 'Manage your collaboration deals' 
              : 'Your active collaborations'}
          </p>
        </div>

        {profile?.user_type === 'business' && (
          <Link
            to="/marketplace?create=true"
            className="inline-flex items-center px-6 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity"
          >
            <Plus className="w-5 h-5 mr-2 stroke-[1.5px]" />
            Create Pocket
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="p-6 border border-neutral-200 dark:border-neutral-700 rounded-natural">
          <div className="text-sm text-neutral-500 mb-2">Active Pockets</div>
          <div className="text-3xl font-semibold">
            {pockets.filter(p => p.status === 'in_progress').length}
          </div>
        </div>
        <div className="p-6 border border-neutral-200 dark:border-neutral-700 rounded-natural">
          <div className="text-sm text-neutral-500 mb-2">Completed</div>
          <div className="text-3xl font-semibold">
            {pockets.filter(p => p.status === 'completed').length}
          </div>
        </div>
        <div className="p-6 border border-neutral-200 dark:border-neutral-700 rounded-natural">
          <div className="text-sm text-neutral-500 mb-2">Total Earnings</div>
          <div className="text-3xl font-semibold flex items-center">
            <DollarSign className="w-6 h-6 mr-1 stroke-[1.5px]" />
            {pockets
              .filter(p => p.status === 'completed')
              .reduce((sum, p) => sum + Number(p.budget), 0)
              .toFixed(2)}
          </div>
        </div>
      </div>

      {/* Pockets List */}
      <div>
        <h2 className="text-2xl font-semibold mb-6">
          {profile?.user_type === 'business' ? 'Your Pockets' : 'Your Projects'}
        </h2>

        {loading ? (
          <div className="text-center py-12 text-neutral-500">Loading...</div>
        ) : pockets.length === 0 ? (
          <div className="text-center py-12 border border-neutral-200 dark:border-neutral-700 rounded-natural">
            <p className="text-neutral-500 mb-4">
              {profile?.user_type === 'business' 
                ? 'No pockets created yet' 
                : 'No active projects yet'}
            </p>
            <Link
              to="/marketplace"
              className="text-accent-500 dark:text-accent-300 hover:underline"
            >
              {profile?.user_type === 'business' ? 'Create your first pocket' : 'Browse marketplace'}
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {pockets.map((pocket) => {
              const StatusIcon = getStatusIcon(pocket.status);
              return (
                <Link
                  key={pocket.id}
                  to={`/pocket/${pocket.id}`}
                  className="block p-6 border border-neutral-200 dark:border-neutral-700 rounded-natural hover:border-black dark:hover:border-white transition-colors"
                >
                  <div className="flex items-start justify-between mb-3">
                    <h3 className="text-xl font-semibold flex-1">{pocket.title}</h3>
                    <div className={`flex items-center space-x-2 text-sm ${getStatusColor(pocket.status)}`}>
                      <StatusIcon className="w-4 h-4 stroke-[1.5px]" />
                      <span className="capitalize">{pocket.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                  <p className="text-neutral-500 mb-4 line-clamp-2">{pocket.description}</p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="text-neutral-500">{pocket.category}</div>
                    <div className="font-semibold flex items-center">
                      <DollarSign className="w-4 h-4 mr-1 stroke-[1.5px]" />
                      {Number(pocket.budget).toFixed(2)}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick Actions */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/marketplace"
          className="p-6 border border-neutral-200 dark:border-neutral-700 rounded-natural hover:border-black dark:hover:border-white transition-colors"
        >
          <h3 className="text-lg font-semibold mb-2">Browse Marketplace</h3>
          <p className="text-sm text-neutral-500">
            {profile?.user_type === 'business' 
              ? 'Discover talented creators' 
              : 'Find new collaboration opportunities'}
          </p>
        </Link>
        <Link
          to="/messages"
          className="p-6 border border-neutral-200 dark:border-neutral-700 rounded-natural hover:border-black dark:hover:border-white transition-colors"
        >
          <h3 className="text-lg font-semibold mb-2">Messages</h3>
          <p className="text-sm text-neutral-500">
            View and reply to conversations
          </p>
        </Link>
      </div>
    </div>
  );
}
