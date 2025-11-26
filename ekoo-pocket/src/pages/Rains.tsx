import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, Video } from '../lib/supabase';
import { Play, Heart, MessageCircle, Share2, Upload, Loader2, Eye } from 'lucide-react';

export default function Rains() {
  const { profile } = useAuth();
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showUpload, setShowUpload] = useState(false);

  // Upload form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);

  useEffect(() => {
    loadVideos();
  }, []);

  const loadVideos = async () => {
    try {
      const { data } = await supabase
        .from('videos')
        .select('*')
        .eq('is_public', true)
        .order('created_at', { ascending: false })
        .limit(20);

      setVideos(data || []);
    } finally {
      setLoading(false);
    }
  };

  const handleVideoUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile || !profile) return;

    setUploading(true);
    try {
      const reader = new FileReader();
      const videoData = await new Promise<string>((resolve) => {
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(videoFile);
      });

      const { data, error } = await supabase.functions.invoke('video-upload', {
        body: {
          videoData,
          fileName: videoFile.name,
          title: title || videoFile.name,
          description,
        },
      });

      if (error) throw error;

      // Reset form
      setTitle('');
      setDescription('');
      setVideoFile(null);
      setShowUpload(false);

      // Reload videos
      loadVideos();
      alert('Video uploaded successfully!');
    } catch (error: any) {
      console.error('Error uploading video:', error);
      alert(error.message || 'Failed to upload video');
    } finally {
      setUploading(false);
    }
  };

  const handleLike = async (videoId: string) => {
    if (!profile) return;

    try {
      const { error } = await supabase.from('video_interactions').insert({
        video_id: videoId,
        user_id: profile.id,
        interaction_type: 'like',
      });

      if (error) {
        // If already liked, remove like
        if (error.code === '23505') {
          await supabase
            .from('video_interactions')
            .delete()
            .eq('video_id', videoId)
            .eq('user_id', profile.id)
            .eq('interaction_type', 'like');
        } else {
          throw error;
        }
      }

      // Update like count
      const { data: interactions } = await supabase
        .from('video_interactions')
        .select('id')
        .eq('video_id', videoId)
        .eq('interaction_type', 'like');

      await supabase
        .from('videos')
        .update({ likes_count: interactions?.length || 0 })
        .eq('id', videoId);

      loadVideos();
    } catch (error) {
      console.error('Error liking video:', error);
    }
  };

  if (showUpload) {
    return (
      <div className="container mx-auto px-6 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6 flex items-center justify-between">
            <h1 className="text-4xl font-semibold">Upload Video</h1>
            <button
              onClick={() => setShowUpload(false)}
              className="px-4 py-2 border-2 border-neutral-300 dark:border-neutral-700 rounded-natural hover:border-black dark:hover:border-white transition-colors"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleVideoUpload} className="space-y-6">
            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Video File
              </label>
              <div className="border border-neutral-300 dark:border-neutral-700 rounded-natural p-6">
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="video-upload"
                  required
                />
                <label
                  htmlFor="video-upload"
                  className="flex flex-col items-center justify-center cursor-pointer text-neutral-500 hover:text-black dark:hover:text-white transition-colors"
                >
                  <Upload className="w-12 h-12 mb-2 stroke-[1.5px]" />
                  <span className="text-sm">
                    {videoFile ? videoFile.name : 'Click to upload video'}
                  </span>
                  <span className="text-xs text-neutral-400 mt-1">
                    Max size: 50MB
                  </span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Title (optional)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-transparent border-b-2 border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none py-2 transition-colors"
                placeholder="Give your video a title"
              />
            </div>

            <div>
              <label className="block text-sm mb-2 text-neutral-600 dark:text-neutral-400">
                Description (optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                className="w-full bg-transparent border border-neutral-300 dark:border-neutral-700 focus:border-accent-500 dark:focus:border-accent-300 outline-none p-3 rounded-natural transition-colors"
                placeholder="Describe your video..."
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !videoFile}
              className="w-full py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {uploading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Uploading...
                </>
              ) : (
                'Upload Video'
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-6 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold mb-2">Rains</h1>
          <p className="text-neutral-500">Video feed from creators</p>
        </div>
        {profile && (
          <button
            onClick={() => setShowUpload(true)}
            className="inline-flex items-center px-6 py-3 bg-accent-500 dark:bg-accent-300 text-white dark:text-black rounded-natural font-medium hover:opacity-90 transition-opacity"
          >
            <Upload className="w-5 h-5 mr-2 stroke-[1.5px]" />
            Upload Video
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-neutral-500">Loading videos...</div>
      ) : videos.length === 0 ? (
        <div className="text-center py-12 border border-neutral-200 dark:border-neutral-700 rounded-natural">
          <p className="text-neutral-500 mb-4">No videos yet</p>
          {profile && (
            <button
              onClick={() => setShowUpload(true)}
              className="text-accent-500 dark:text-accent-300 hover:underline"
            >
              Be the first to upload a video
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {videos.map((video) => (
            <div
              key={video.id}
              className="border border-neutral-200 dark:border-neutral-700 rounded-natural overflow-hidden hover:border-black dark:hover:border-white transition-all"
            >
              {/* Video Thumbnail/Player */}
              <div className="relative aspect-video bg-neutral-100 dark:bg-neutral-900">
                {video.thumbnail_url ? (
                  <img
                    src={video.thumbnail_url}
                    alt={video.title || 'Video thumbnail'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Play className="w-12 h-12 text-neutral-400 stroke-[1.5px]" />
                  </div>
                )}
                <a
                  href={video.video_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 hover:bg-opacity-30 transition-all"
                >
                  <div className="w-16 h-16 rounded-full bg-white dark:bg-black bg-opacity-80 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                    <Play className="w-8 h-8 stroke-[1.5px] ml-1" />
                  </div>
                </a>
              </div>

              {/* Video Info */}
              <div className="p-4">
                <h3 className="font-semibold mb-2 line-clamp-2">
                  {video.title || 'Untitled Video'}
                </h3>
                {video.description && (
                  <p className="text-sm text-neutral-500 mb-3 line-clamp-2">
                    {video.description}
                  </p>
                )}

                {/* Interaction Buttons */}
                <div className="flex items-center gap-4 text-sm text-neutral-500">
                  <button
                    onClick={() => handleLike(video.id)}
                    className="flex items-center gap-1 hover:text-semantic-error transition-colors"
                  >
                    <Heart className="w-4 h-4 stroke-[1.5px]" />
                    {video.likes_count}
                  </button>
                  <div className="flex items-center gap-1">
                    <MessageCircle className="w-4 h-4 stroke-[1.5px]" />
                    {video.comments_count}
                  </div>
                  <div className="flex items-center gap-1">
                    <Eye className="w-4 h-4 stroke-[1.5px]" />
                    {video.views_count}
                  </div>
                  <button className="ml-auto hover:text-black dark:hover:text-white transition-colors">
                    <Share2 className="w-4 h-4 stroke-[1.5px]" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
