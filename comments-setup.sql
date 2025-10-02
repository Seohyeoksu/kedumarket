-- =====================================================
-- Comments and Replies Setup
-- =====================================================
-- Run this in Supabase SQL Editor to add comments feature
-- =====================================================

-- 1. Create comments table
-- =====================================================
create table public.comments (
  id uuid default gen_random_uuid() primary key,
  website_id uuid references public.websites(id) on delete cascade not null,
  user_id uuid references auth.users(id) on delete cascade not null,
  user_name text not null,
  user_avatar_url text,
  content text not null,
  parent_id uuid references public.comments(id) on delete cascade,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.comments enable row level security;

-- RLS Policies for comments
create policy "Anyone can view comments"
  on public.comments for select
  using (true);

create policy "Authenticated users can create comments"
  on public.comments for insert
  with check (auth.uid() = user_id);

create policy "Users can update own comments"
  on public.comments for update
  using (auth.uid() = user_id);

create policy "Users can delete own comments"
  on public.comments for delete
  using (auth.uid() = user_id);

-- Create indexes for better performance
create index comments_website_id_idx on public.comments(website_id);
create index comments_user_id_idx on public.comments(user_id);
create index comments_parent_id_idx on public.comments(parent_id);
create index comments_created_at_idx on public.comments(created_at desc);

-- =====================================================
-- Setup Complete!
-- =====================================================