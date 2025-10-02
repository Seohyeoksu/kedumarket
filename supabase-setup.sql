-- =====================================================
-- WebMarket Database Setup Script
-- =====================================================
-- Run this entire script in Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste & Run
-- =====================================================

-- 1. Create websites table
-- =====================================================
create table public.websites (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text not null,
  url text not null,
  preview_image_url text,
  category text not null,
  tags text[] default array[]::text[],
  creator_id uuid references auth.users(id) on delete cascade,
  creator_name text,
  creator_avatar_url text,
  likes_count integer default 0,
  views_count integer default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable Row Level Security
alter table public.websites enable row level security;

-- RLS Policies for websites
create policy "Anyone can view websites"
  on public.websites for select
  using (true);

create policy "Authenticated users can create websites"
  on public.websites for insert
  with check (auth.uid() = creator_id);

create policy "Users can update own websites"
  on public.websites for update
  using (auth.uid() = creator_id);

create policy "Users can delete own websites"
  on public.websites for delete
  using (auth.uid() = creator_id);

-- Create indexes for better performance
create index websites_category_idx on public.websites(category);
create index websites_creator_id_idx on public.websites(creator_id);
create index websites_created_at_idx on public.websites(created_at desc);
create index websites_likes_count_idx on public.websites(likes_count desc);

-- =====================================================
-- 2. Create likes table
-- =====================================================
create table public.likes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  website_id uuid references public.websites(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, website_id)
);

-- Enable Row Level Security
alter table public.likes enable row level security;

-- RLS Policies for likes
create policy "Users can view all likes"
  on public.likes for select
  using (true);

create policy "Users can like websites"
  on public.likes for insert
  with check (auth.uid() = user_id);

create policy "Users can unlike websites"
  on public.likes for delete
  using (auth.uid() = user_id);

-- Create indexes
create index likes_user_id_idx on public.likes(user_id);
create index likes_website_id_idx on public.likes(website_id);

-- =====================================================
-- 3. Create automatic like counter triggers
-- =====================================================
-- Function to increment likes count
create or replace function increment_likes_count()
returns trigger as $$
begin
  update public.websites
  set likes_count = likes_count + 1
  where id = new.website_id;
  return new;
end;
$$ language plpgsql;

-- Function to decrement likes count
create or replace function decrement_likes_count()
returns trigger as $$
begin
  update public.websites
  set likes_count = likes_count - 1
  where id = old.website_id;
  return old;
end;
$$ language plpgsql;

-- Create triggers
create trigger on_like_created
  after insert on public.likes
  for each row execute procedure increment_likes_count();

create trigger on_like_deleted
  after delete on public.likes
  for each row execute procedure decrement_likes_count();

-- =====================================================
-- 4. Storage Policies (Run AFTER creating bucket)
-- =====================================================
-- First create the bucket manually in Supabase Dashboard:
-- Storage → Create bucket → Name: "website-previews" → Public: YES

-- Then run these policies:
create policy "Anyone can view preview images"
  on storage.objects for select
  using (bucket_id = 'website-previews');

create policy "Authenticated users can upload preview images"
  on storage.objects for insert
  with check (
    bucket_id = 'website-previews'
    and auth.role() = 'authenticated'
  );

create policy "Users can delete own images"
  on storage.objects for delete
  using (
    bucket_id = 'website-previews'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

-- =====================================================
-- 5. Insert Sample Data (Optional)
-- =====================================================
insert into public.websites (title, description, url, preview_image_url, category, tags, creator_name, creator_avatar_url, likes_count, views_count) values
('Modern Portfolio Template', 'A clean and modern portfolio website featuring smooth animations, dark mode support, and responsive design. Perfect for showcasing your creative work.', 'https://portfolio-example.vercel.app', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=450&fit=crop', 'Portfolio', ARRAY['React', 'Next.js', 'Animation', 'Dark Mode'], 'Sarah Kim', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah', 124, 2341),

('E-commerce Store', 'Full-featured online store with shopping cart, payment integration, and admin dashboard. Built with modern tech stack for optimal performance.', 'https://shop-example.vercel.app', 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&h=450&fit=crop', 'E-commerce', ARRAY['Next.js', 'Stripe', 'TypeScript', 'Tailwind'], 'John Park', 'https://api.dicebear.com/7.x/avataaars/svg?seed=John', 89, 1543),

('SaaS Landing Page', 'High-converting landing page for SaaS products. Includes pricing tables, feature sections, testimonials, and CTA sections.', 'https://saas-landing.vercel.app', 'https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=450&fit=crop', 'Landing Page', ARRAY['Marketing', 'Conversion', 'SEO', 'Responsive'], 'Emily Chen', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emily', 156, 3210),

('Tech Blog Platform', 'Minimalist blog platform with markdown support, syntax highlighting, and reading time estimates. Great for technical writers.', 'https://techblog-example.vercel.app', 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&h=450&fit=crop', 'Blog', ARRAY['Markdown', 'MDX', 'Blog', 'Content'], 'David Lee', 'https://api.dicebear.com/7.x/avataaars/svg?seed=David', 73, 987),

('Corporate Business Site', 'Professional business website with team profiles, services showcase, and contact forms. Optimized for enterprise clients.', 'https://corporate-example.vercel.app', 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=450&fit=crop', 'Business', ARRAY['Corporate', 'Professional', 'B2B', 'Forms'], 'Michelle Wang', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Michelle', 62, 1124),

('Online Learning Platform', 'Interactive e-learning platform with video courses, quizzes, and progress tracking. Student and instructor dashboards included.', 'https://elearning-example.vercel.app', 'https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=800&h=450&fit=crop', 'Education', ARRAY['Education', 'Video', 'Interactive', 'LMS'], 'Alex Johnson', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', 198, 4567),

('Project Management Tool', 'Collaborative project management SaaS with kanban boards, team collaboration, and real-time updates.', 'https://projectmanager-example.vercel.app', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=450&fit=crop', 'SaaS', ARRAY['Productivity', 'Collaboration', 'Real-time', 'Dashboard'], 'Chris Martinez', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Chris', 211, 5234),

('Creative Agency Showcase', 'Bold and creative portfolio for agencies. Features stunning animations, case studies, and client testimonials.', 'https://agency-example.vercel.app', 'https://images.unsplash.com/photo-1559028012-481c04fa702d?w=800&h=450&fit=crop', 'Portfolio', ARRAY['Agency', 'Creative', 'Animation', 'Showcase'], 'Lisa Brown', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Lisa', 143, 2890);

-- =====================================================
-- Setup Complete!
-- =====================================================
-- Next Steps:
-- 1. Go to Storage → Create bucket "website-previews" (Public: YES)
-- 2. Configure Google OAuth in Authentication → Providers
-- 3. Update environment variables in your .env.local
-- 4. Run: npm run dev
-- =====================================================