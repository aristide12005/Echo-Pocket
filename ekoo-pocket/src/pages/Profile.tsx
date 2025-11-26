import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase, User } from '../lib/supabase';
import { MapPin, Link as LinkIcon, Star } from 'lucide-react';

export default function Profile() {
  const { username } = useParams();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, [username]);

  const loadUser = async () => {
    try {
      const { data } = await supabase
        .from('users')
        .select('*')
        .eq('username', username)
        .maybeSingle();

      setUser(data);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center py-12 text-neutral-500">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="text-center py-12 text-neutral-500">User not found</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-start gap-8 mb-8">
          {/* Avatar */}
          <div className="w-24 h-24 rounded-natural border-2 border-neutral-200 dark:border-neutral-700 flex items-center justify-center text-4xl font-semibold">
            {user.username[0].toUpperCase()}
          </div>

          {/* Info */}
          <div className="flex-1">
            <h1 className="text-4xl font-semibold mb-2">{user.full_name}</h1>
            <p className="text-xl text-neutral-500 mb-4">@{user.username}</p>

            <div className="flex flex-wrap gap-4 mb-4 text-sm text-neutral-500">
              {user.user_type && (
                <div className="capitalize">
                  {user.user_type}
                </div>
              )}
              {user.location && (
                <div className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1 stroke-[1.5px]" />
                  {user.location}
                </div>
              )}
              <div className="flex items-center">
                <Star className="w-4 h-4 mr-1 stroke-[1.5px]" />
                {user.rating.toFixed(1)} ({user.total_reviews} reviews)
              </div>
            </div>

            {user.bio && (
              <p className="text-neutral-600 dark:text-neutral-400 mb-4">{user.bio}</p>
            )}

            {user.categories && user.categories.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {user.categories.map((category) => (
                  <span
                    key={category}
                    className="px-3 py-1 text-sm border border-neutral-300 dark:border-neutral-700 rounded-natural"
                  >
                    {category}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Business specific info */}
        {user.user_type === 'business' && (
          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-8">
            <h2 className="text-2xl font-semibold mb-4">Business Information</h2>
            {user.business_name && (
              <p className="mb-2">
                <span className="text-neutral-500">Name:</span> {user.business_name}
              </p>
            )}
            {user.business_description && (
              <p className="text-neutral-600 dark:text-neutral-400 mt-4">
                {user.business_description}
              </p>
            )}
          </div>
        )}

        {/* Creator specific info */}
        {user.user_type === 'creator' && user.portfolio_url && (
          <div className="border-t border-neutral-200 dark:border-neutral-700 pt-8">
            <h2 className="text-2xl font-semibold mb-4">Portfolio</h2>
            <a
              href={user.portfolio_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-accent-500 dark:text-accent-300 hover:underline"
            >
              <LinkIcon className="w-4 h-4 mr-2 stroke-[1.5px]" />
              View Portfolio
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
