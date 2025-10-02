# K-Edu-Market 배포 가이드

## Vercel 배포 단계

### 1. Vercel 계정 준비
- https://vercel.com 에서 GitHub 계정으로 로그인

### 2. 프로젝트 배포
1. Vercel 대시보드에서 'Add New Project' 클릭
2. GitHub 저장소 선택
3. 프레임워크: Next.js 자동 감지
4. 'Deploy' 클릭

### 3. 환경 변수 설정
Vercel 프로젝트 Settings > Environment Variables에서 추가:

```
NEXT_PUBLIC_SUPABASE_URL=https://ehbodjxywifiaufjpuar.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVoYm9kanh5d2lmaWF1ZmpwdWFyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkyMzYwMTIsImV4cCI6MjA3NDgxMjAxMn0.wF8X5sIf91XAr5RPhCic_H4aH3rgA-hxgAAllNoqa7w
NEXT_PUBLIC_APP_URL=https://your-project.vercel.app
```

### 4. Supabase 리다이렉트 URL 설정
Supabase Dashboard > Authentication > URL Configuration:

**Redirect URLs 추가:**
- https://your-project.vercel.app/auth/callback
- https://your-project.vercel.app/*

**Site URL:**
- https://your-project.vercel.app

### 5. 재배포
환경 변수 설정 후 Vercel에서 'Redeploy' 클릭

## 배포 완료!

