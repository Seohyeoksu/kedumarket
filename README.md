# WebMarket - Website Showcase Platform

A modern, full-stack web application for discovering and sharing amazing web projects. Built with Next.js 14, TypeScript, Supabase, and shadcn/ui.

![WebMarket](https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&h=600&fit=crop)

## 🚀 Features

- **Browse Websites**: Discover curated web projects with beautiful gallery layout
- **Advanced Filtering**: Filter by category, search, and sort by latest/popular/most viewed
- **User Authentication**: Secure Google OAuth integration via Supabase Auth
- **Submit Projects**: Share your own websites with the community
- **Like System**: Save your favorite projects (requires authentication)
- **User Profile**: Manage your submitted websites and track statistics
- **Responsive Design**: Fully responsive UI that works on all devices
- **Dark Mode Ready**: Built with shadcn/ui for consistent theming
- **Image Upload**: Upload preview images directly to Supabase Storage
- **Real-time Updates**: Optimistic UI updates for instant feedback

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL)
- **Authentication**: Supabase Auth (Google OAuth)
- **Storage**: Supabase Storage
- **Deployment**: [Vercel](https://vercel.com/)

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Node.js 18+ and npm
- A Supabase account ([Sign up here](https://supabase.com))
- A Google Cloud Console account (for OAuth)

## 🔧 Installation & Setup

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd market
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

Follow the detailed guide in [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) to:
- Create a Supabase project
- Set up database tables and policies
- Configure Google OAuth
- Create storage buckets

### 4. Configure environment variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Update `.env.local` with your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
market/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── (auth)/
│   │   │   └── login/         # Login page
│   │   ├── auth/
│   │   │   └── callback/      # OAuth callback handler
│   │   ├── profile/           # User profile page
│   │   ├── submit/            # Submit website page
│   │   ├── layout.tsx         # Root layout
│   │   └── page.tsx           # Home page
│   ├── components/            # React components
│   │   ├── ui/                # shadcn/ui components
│   │   ├── header.tsx         # Main header
│   │   ├── website-card.tsx   # Website card component
│   │   ├── website-grid.tsx   # Website grid layout
│   │   └── website-detail-dialog.tsx
│   ├── lib/                   # Utility functions
│   │   ├── supabase/          # Supabase client & queries
│   │   ├── auth-context.tsx   # Auth context provider
│   │   ├── mock-data.ts       # Sample data
│   │   └── utils.ts           # Helper functions
│   └── types/                 # TypeScript type definitions
│       └── database.types.ts  # Database schema types
├── public/                    # Static assets
├── .env.local                 # Environment variables (not in git)
├── .env.example               # Example environment variables
├── SUPABASE_SETUP.md         # Supabase setup guide
├── components.json            # shadcn/ui config
├── tailwind.config.ts         # Tailwind configuration
├── tsconfig.json              # TypeScript configuration
└── package.json               # Dependencies
```

## 🗃️ Database Schema

### websites table
```sql
- id (uuid, primary key)
- title (text)
- description (text)
- url (text)
- preview_image_url (text, nullable)
- category (text)
- tags (text array)
- creator_id (uuid, foreign key to auth.users)
- creator_name (text)
- creator_avatar_url (text)
- likes_count (integer)
- views_count (integer)
- created_at (timestamp)
- updated_at (timestamp)
```

### likes table
```sql
- id (uuid, primary key)
- user_id (uuid, foreign key to auth.users)
- website_id (uuid, foreign key to websites)
- created_at (timestamp)
- unique constraint on (user_id, website_id)
```

## 🔐 Authentication Flow

1. User clicks "Sign In" button
2. Redirects to Google OAuth consent screen
3. After approval, redirects to `/auth/callback`
4. Session is established and user is redirected to home page
5. User can now submit websites and like projects

## 🎨 Available Categories

- Portfolio
- Business
- E-commerce
- Blog
- Landing Page
- SaaS
- Education
- Other

## 📝 Key Features Explained

### Demo Mode
The app works without Supabase configuration using mock data. Once you configure Supabase, it automatically switches to live data.

### Optimistic Updates
When liking a website, the UI updates immediately before the database, providing instant feedback.

### Image Upload
Users can upload preview images (up to 5MB) which are stored in Supabase Storage with public access.

### Protected Routes
The `/submit` and `/profile` routes are protected by middleware and require authentication.

## 🚀 Deployment to Vercel

### 1. Push your code to GitHub

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

### 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Import Project"
3. Select your GitHub repository
4. Configure environment variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `NEXT_PUBLIC_APP_URL` (your Vercel URL)
5. Click "Deploy"

### 3. Update Supabase Redirect URLs

After deployment, update your Supabase project:

1. Go to Supabase Dashboard → Authentication → URL Configuration
2. Add your Vercel URL to "Redirect URLs":
   ```
   https://your-app.vercel.app/auth/callback
   ```

### 4. Update Google OAuth

Add your Vercel URL to Google Cloud Console:

1. Go to Google Cloud Console → APIs & Services → Credentials
2. Edit your OAuth 2.0 Client
3. Add to "Authorized redirect URIs":
   ```
   https://your-project-id.supabase.co/auth/v1/callback
   ```

## 🧪 Testing

The app includes sample data for testing without Supabase:
- 8 sample websites across different categories
- Mock user profiles with avatars
- Fully functional filtering and sorting

## 🐛 Troubleshooting

### "Using mock data" message
- Your Supabase environment variables are not configured
- Check `.env.local` file exists and has correct values
- Restart the development server

### Google OAuth errors
- Verify redirect URLs are correctly configured
- Check Google Cloud Console credentials
- Ensure OAuth consent screen is properly set up

### Image upload fails
- Check Supabase Storage bucket exists (`website-previews`)
- Verify storage policies are correctly set
- Image size must be under 5MB

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [shadcn/ui Documentation](https://ui.shadcn.com)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)
- Sample images from [Unsplash](https://unsplash.com)
- Avatars from [DiceBear](https://dicebear.com)

---

Built with ❤️ using Next.js and Supabase