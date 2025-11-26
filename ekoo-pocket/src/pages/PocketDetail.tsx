import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Pocket } from '../lib/supabase';
import { ArrowLeft, DollarSign, Calendar, MessageSquare } from 'lucide-react';

export default function PocketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const [pocket, setPocket] = useState<Pocket | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPocket();
  }, [id]);

  const loadPocket = async () => {
    try {
      const { data } = await supabase
        .from('pockets')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      setPocket(data);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (!profile || !pocket) return;

    try {
      // Submit application
      const { error } = await supabase.from('pocket_requests').insert({
        pocket_id: pocket.id,
        creator_id: profile.id,
        message: 'I would like to work on this project.',
      });

      if (error) throw error;

      // Create conversation
      const { error: convError } = await supabase.from('conversations').insert({
        pocket_id: pocket.id,
        business_id: pocket.business_id,
        creator_id: profile.id,
      });

      // Ignore unique constraint errors (conversation already exists)
      if (convError && convError.code !== '23505') {
        console.error('Failed to create conversation:', convError);
      }

      alert('Application submitted successfully!');
      navigate('/dashboard');
    } catch (error: any) {
      if (error.code === '23505') {
        alert('You have already applied to this pocket');
      } else {
        alert('Failed to submit application');
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center py-12 text-neutral-500">Loading...</div>
      </div>
    );
  }

  if (!pocket) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center py-12">
          <p className="text-neutral-500 mb-4">Pocket not found</p>
          <Link to="/marketplace" className="text-accent-500 dark:text-accent-300 hover:underline">
            Back to marketplace
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <Link to="/marketplace" className="inline-flex items-center text-neutral-500 hover:text-black dark:hover:text-white mb-6">
        <ArrowLeft className="w-5 h-5 mr-2 stroke-[1.5px]" />
        Back to marketplace
      </Link>

      <div className="max-w-3xl mx-auto">
        <div className="mb-6">
          <div className="text-sm text-neutral-400 mb-2">{pocket.category}</div>
          <h1 className="text-4xl font-semibold mb-4">{pocket.title}</h1>
          <div className="flex items-center gap-4 text-sm text-neutral-500">
            <div className="flex items-center">
              <DollarSign className="w-4 h-4 mr-1 stroke-[1.5px]" />
              {Number(pocket.budget).toFixed(2)}
            </div>
            {pocket.deadline && (
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-1 stroke-[1.5px]" />
                {new Date(pocket.deadline).toLocaleDateString()}
              </div>
            )}
            <div className="capitalize">
              Status: {pocket.status.replace('_', ' ')}
            </div>
          </div>
        </div>

        <div className="prose max-w-none mb-8">
          <h2 className="text-xl font-semibold mb-3">Description</h2>
          <p className="text-neutral-600 dark:text-neutral-400 whitespace-pre-wrap">
            {pocket.description}
          </p>
        </div>

        {pocket.guidelines && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold mb-3">Guidelines</h2>
            <p className="text-neutral-600 dark:text-neutral-400 whitespace-pre-wrap">
              {pocket.guidelines}
            </p>
          </div>
        )}

        {profile?.user_type === 'creator' && pocket.status === 'open' && (
          <div className="flex gap-4">
            <button
              onClick={handleApply}
              className="flex-1 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity"
            >
              Apply for this Pocket
            </button>
            <Link
              to={`/messages/${pocket.id}`}
              className="px-6 py-3 border-2 border-neutral-300 dark:border-neutral-700 rounded-natural font-medium hover:border-black dark:hover:border-white transition-colors flex items-center"
            >
              <MessageSquare className="w-5 h-5 mr-2 stroke-[1.5px]" />
              Message
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
