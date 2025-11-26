import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Pocket } from '../lib/supabase';
import { Search, Filter, DollarSign, X, Loader2 } from 'lucide-react';

export default function Marketplace() {
  const { profile } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const showCreate = searchParams.get('create') === 'true';

  const [pockets, setPockets] = useState<Pocket[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  
  // Create form state
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [budget, setBudget] = useState('');
  const [deadline, setDeadline] = useState('');

  const CATEGORIES = [
    'Fashion & Beauty',
    'Food & Beverage',
    'Tech & Gaming',
    'Fitness & Wellness',
    'Travel & Lifestyle',
    'Education',
    'Entertainment',
    'Business Services',
  ];

  useEffect(() => {
    loadPockets();
  }, []);

  const loadPockets = async () => {
    try {
      const { data } = await supabase
        .from('pockets')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      setPockets(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePocket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setCreating(true);
    try {
      const { error } = await supabase.from('pockets').insert({
        business_id: profile.id,
        title,
        description,
        category,
        budget: parseFloat(budget),
        deposit_amount: parseFloat(budget) * 0.1, // 10% deposit
        deadline: deadline || null,
        status: 'open',
      });

      if (error) throw error;

      // Reset form and reload
      setTitle('');
      setDescription('');
      setCategory('');
      setBudget('');
      setDeadline('');
      setSearchParams({});
      loadPockets();
    } catch (error) {
      console.error('Error creating pocket:', error);
      alert('Failed to create pocket');
    } finally {
      setCreating(false);
    }
  };

  const filteredPockets = pockets.filter((pocket) => {
    const matchesSearch = pocket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      pocket.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || pocket.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (showCreate && profile?.user_type === 'business') {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-4xl font-semibold">Create New Pocket</h1>
            <button
              onClick={() => setSearchParams({})}
              className="p-2 text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
            >
              <X className="w-6 h-6 stroke-[1.5px]" />
            </button>
          </div>

          <form onSubmit={handleCreatePocket} className="space-y-6">
            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                placeholder="e.g., Instagram Reel for Product Launch"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Description
              </label>
              <textarea
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={6}
                className="w-full bg-transparent border border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none p-3 rounded-natural transition-colors"
                placeholder="Describe what you need..."
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Category
              </label>
              <select
                required
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-transparent border border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none p-3 rounded-natural transition-colors"
              >
                <option value="">Select a category</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Budget (USD)
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Deadline (optional)
              </label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {creating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                'Create Pocket'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-semibold mb-2">Marketplace</h1>
        <p className="text-neutral-500">
          {profile?.user_type === 'business' 
            ? 'Browse available creators' 
            : 'Discover collaboration opportunities'}
        </p>
      </div>

      {/* Filters */}
      <div className="mb-8 flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 stroke-[1.5px]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pockets..."
            className="w-full pl-12 pr-4 py-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-natural outline-none focus:border-accent-500 dark:focus:border-accent-300 transition-colors"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-neutral-400 stroke-[1.5px]" />
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="pl-12 pr-8 py-3 bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-700 rounded-natural outline-none focus:border-accent-500 dark:focus:border-accent-300 transition-colors appearance-none"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Pockets Grid */}
      {loading ? (
        <div className="text-center py-12 text-neutral-500">Loading...</div>
      ) : filteredPockets.length === 0 ? (
        <div className="text-center py-12 border border-neutral-200 dark:border-neutral-700 rounded-natural">
          <p className="text-neutral-500">No pockets found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPockets.map((pocket) => (
            <Link
              key={pocket.id}
              to={`/pocket/${pocket.id}`}
              className="p-6 border border-neutral-200 dark:border-neutral-700 rounded-natural hover:border-black dark:hover:border-white transition-all hover:-translate-y-0.5"
            >
              <div className="mb-3">
                <div className="text-xs text-neutral-400 mb-2">{pocket.category}</div>
                <h3 className="text-lg font-semibold mb-2">{pocket.title}</h3>
              </div>
              <p className="text-sm text-neutral-500 mb-4 line-clamp-3">{pocket.description}</p>
              <div className="flex items-center justify-between">
                <div className="font-semibold flex items-center text-lg">
                  <DollarSign className="w-5 h-5 mr-1 stroke-[1.5px]" />
                  {Number(pocket.budget).toFixed(2)}
                </div>
                <div className="text-xs text-accent-500 dark:text-accent-300">
                  View Details →
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
