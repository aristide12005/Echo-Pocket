import { createClient } from '@supabase/supabase-js';

const supabaseUrl = "https://txhgzqpejugsxsshginl.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InR4aGd6cXBlanVnc3hzc2hnaW5sIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxMTIwNDMsImV4cCI6MjA3OTY4ODA0M30.lcx7m4SpgAmJCLHO2XJV98xJ2I703czn3MsOXufgN8w";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserType = 'creator' | 'business';

export interface User {
  id: string;
  user_type: UserType;
  username: string;
  full_name: string;
  email: string;
  phone?: string;
  bio?: string;
  avatar_url?: string;
  location?: string;
  categories?: string[];
  portfolio_url?: string;
  business_name?: string;
  business_logo_url?: string;
  business_description?: string;
  social_tiktok?: string;
  social_instagram?: string;
  rating: number;
  total_reviews: number;
  created_at: string;
  updated_at: string;
}

export interface Pocket {
  id: string;
  business_id: string;
  title: string;
  description: string;
  category: string;
  budget: number;
  deposit_amount: number;
  status: 'open' | 'in_progress' | 'completed' | 'cancelled';
  deadline?: string;
  resources_urls?: string[];
  guidelines?: string;
  assigned_creator_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  pocket_id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  message_type: 'text' | 'draft' | 'video' | 'payment_request';
  attachment_url?: string;
  parent_message_id?: string;
  is_read: boolean;
  created_at: string;
}

export interface Video {
  id: string;
  user_id: string;
  title?: string;
  description?: string;
  video_url: string;
  thumbnail_url?: string;
  duration?: number;
  pocket_id?: string;
  likes_count: number;
  comments_count: number;
  views_count: number;
  is_public: boolean;
  created_at: string;
}
