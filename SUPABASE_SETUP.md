# Supabase 설정 가이드

이 가이드는 웹사이트 마켓플레이스를 위한 Supabase 데이터베이스를 설정하는 방법을 안내합니다.

## 1. Supabase 프로젝트 생성

1. [Supabase](https://supabase.com)에 접속하여 계정을 생성하거나 로그인합니다
2. "New Project" 버튼을 클릭합니다
3. 프로젝트 이름, 데이터베이스 비밀번호, 리전을 설정합니다
4. 프로젝트가 생성될 때까지 기다립니다 (약 2분 소요)

## 2. 환경변수 설정

프로젝트가 생성되면 다음 정보를 확인합니다:

1. 왼쪽 메뉴에서 "Settings" > "API"로 이동
2. 다음 값들을 복사합니다:
   - **Project URL**: `NEXT_PUBLIC_SUPABASE_URL`
   - **anon/public key**: `NEXT_PUBLIC_SUPABASE_ANON_KEY`

3. `.env.local` 파일을 열고 값을 입력합니다:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 3. 데이터베이스 테이블 생성

Supabase Dashboard에서 SQL Editor를 엽니다 (왼쪽 메뉴 > SQL Editor).

### 3.1 websites 테이블 생성

다음 SQL을 실행합니다:

```sql
-- websites 테이블 생성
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

-- RLS (Row Level Security) 활성화
alter table public.websites enable row level security;

-- 모두 읽기 가능
create policy "Anyone can view websites"
  on public.websites for select
  using (true);

-- 인증된 사용자만 생성 가능
create policy "Authenticated users can create websites"
  on public.websites for insert
  with check (auth.uid() = creator_id);

-- 본인만 수정 가능
create policy "Users can update own websites"
  on public.websites for update
  using (auth.uid() = creator_id);

-- 본인만 삭제 가능
create policy "Users can delete own websites"
  on public.websites for delete
  using (auth.uid() = creator_id);

-- 인덱스 생성 (성능 최적화)
create index websites_category_idx on public.websites(category);
create index websites_creator_id_idx on public.websites(creator_id);
create index websites_created_at_idx on public.websites(created_at desc);
create index websites_likes_count_idx on public.websites(likes_count desc);
```

### 3.2 likes 테이블 생성

```sql
-- likes 테이블 생성
create table public.likes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  website_id uuid references public.websites(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, website_id)
);

-- RLS 활성화
alter table public.likes enable row level security;

-- 모두 읽기 가능
create policy "Users can view all likes"
  on public.likes for select
  using (true);

-- 인증된 사용자만 좋아요 가능
create policy "Users can like websites"
  on public.likes for insert
  with check (auth.uid() = user_id);

-- 본인 좋아요만 삭제 가능
create policy "Users can unlike websites"
  on public.likes for delete
  using (auth.uid() = user_id);

-- 인덱스 생성
create index likes_user_id_idx on public.likes(user_id);
create index likes_website_id_idx on public.likes(website_id);
```

### 3.3 likes_count 자동 업데이트 함수 (선택사항)

좋아요 수를 자동으로 업데이트하는 트리거를 생성합니다:

```sql
-- 좋아요 카운트 증가 함수
create or replace function increment_likes_count()
returns trigger as $$
begin
  update public.websites
  set likes_count = likes_count + 1
  where id = new.website_id;
  return new;
end;
$$ language plpgsql;

-- 좋아요 카운트 감소 함수
create or replace function decrement_likes_count()
returns trigger as $$
begin
  update public.websites
  set likes_count = likes_count - 1
  where id = old.website_id;
  return old;
end;
$$ language plpgsql;

-- 트리거 생성
create trigger on_like_created
  after insert on public.likes
  for each row execute procedure increment_likes_count();

create trigger on_like_deleted
  after delete on public.likes
  for each row execute procedure decrement_likes_count();
```

## 4. Storage 버킷 생성 (이미지 업로드용)

1. 왼쪽 메뉴에서 "Storage"를 클릭합니다
2. "Create a new bucket" 버튼을 클릭합니다
3. Bucket 이름: `website-previews`
4. Public bucket: **체크** (공개 접근 허용)
5. "Create bucket" 버튼을 클릭합니다

### Storage 정책 설정

SQL Editor에서 다음을 실행합니다:

```sql
-- 누구나 이미지 조회 가능
create policy "Anyone can view preview images"
  on storage.objects for select
  using (bucket_id = 'website-previews');

-- 인증된 사용자만 업로드 가능
create policy "Authenticated users can upload preview images"
  on storage.objects for insert
  with check (
    bucket_id = 'website-previews'
    and auth.role() = 'authenticated'
  );

-- 본인이 업로드한 이미지만 삭제 가능
create policy "Users can delete own images"
  on storage.objects for delete
  using (
    bucket_id = 'website-previews'
    and auth.uid()::text = (storage.foldername(name))[1]
  );
```

## 5. Google OAuth 설정

### 5.1 Google Cloud Console 설정

1. [Google Cloud Console](https://console.cloud.google.com/)에 접속합니다
2. 새 프로젝트를 생성하거나 기존 프로젝트를 선택합니다
3. 왼쪽 메뉴에서 "APIs & Services" > "Credentials"로 이동합니다
4. "+ CREATE CREDENTIALS" > "OAuth client ID"를 클릭합니다
5. Application type: **Web application** 선택
6. Name: 원하는 이름 입력 (예: "Website Marketplace")
7. Authorized redirect URIs에 다음을 추가합니다:
   ```
   https://your-project-id.supabase.co/auth/v1/callback
   ```
   (your-project-id는 Supabase 프로젝트 URL에서 확인)

8. "Create" 버튼을 클릭합니다
9. Client ID와 Client Secret을 복사해둡니다

### 5.2 Supabase에 Google OAuth 설정

1. Supabase Dashboard로 돌아갑니다
2. 왼쪽 메뉴에서 "Authentication" > "Providers"로 이동합니다
3. Google을 찾아서 토글을 활성화합니다
4. Google Cloud Console에서 복사한 정보를 입력합니다:
   - **Client ID**: 복사한 Client ID
   - **Client Secret**: 복사한 Client Secret
5. "Save" 버튼을 클릭합니다

### 5.3 로컬 개발용 Redirect URL 추가

1. "Authentication" > "URL Configuration"으로 이동합니다
2. "Redirect URLs"에 다음을 추가합니다:
   ```
   http://localhost:3000/auth/callback
   ```

## 6. 샘플 데이터 삽입 (선택사항)

테스트를 위해 샘플 데이터를 삽입할 수 있습니다:

```sql
-- 샘플 웹사이트 데이터 삽입
insert into public.websites (title, description, url, preview_image_url, category, tags, creator_name, creator_avatar_url, likes_count, views_count) values
('Modern Portfolio Template', 'A clean and modern portfolio website featuring smooth animations, dark mode support, and responsive design.', 'https://portfolio-example.vercel.app', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=450&fit=crop', 'Portfolio', ARRAY['React', 'Next.js', 'Animation', 'Dark Mode'], 'Sarah Kim', 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah', 124, 2341),
('E-commerce Store', 'Full-featured online store with shopping cart, payment integration, and admin dashboard.', 'https://shop-example.vercel.app', 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?w=800&h=450&fit=crop', 'E-commerce', ARRAY['Next.js', 'Stripe', 'TypeScript', 'Tailwind'], 'John Park', 'https://api.dicebear.com/7.x/avataaars/svg?seed=John', 89, 1543);
```

## 7. 설정 확인

모든 설정이 완료되었는지 확인합니다:

- [ ] Supabase 프로젝트 생성됨
- [ ] 환경변수 설정 완료 (.env.local)
- [ ] websites 테이블 생성 및 RLS 정책 설정
- [ ] likes 테이블 생성 및 RLS 정책 설정
- [ ] Storage 버킷 생성 (website-previews)
- [ ] Google OAuth 설정 완료
- [ ] Redirect URLs 설정 완료

## 8. 테스트

개발 서버를 실행하여 연결을 테스트합니다:

```bash
npm run dev
```

브라우저에서 http://localhost:3000 을 열어 애플리케이션이 정상 작동하는지 확인합니다.

## 문제 해결

### 연결 오류
- `.env.local` 파일의 URL과 키가 정확한지 확인
- 개발 서버 재시작 필요

### Google 로그인 오류
- Redirect URLs가 정확히 설정되어 있는지 확인
- Google Cloud Console에서 OAuth 동의 화면 설정 완료 여부 확인

### RLS 정책 오류
- 정책이 올바르게 생성되었는지 SQL Editor에서 확인
- `auth.uid()`가 올바른 사용자 ID를 반환하는지 확인