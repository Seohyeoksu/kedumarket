'use client'

import { useState, useMemo, useEffect } from 'react'
import Link from 'next/link'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'
import { getWebsites, getUserLikes, likeWebsite, unlikeWebsite } from '@/lib/supabase/queries'
import { Header } from '@/components/header'
import { WebsiteGrid } from '@/components/website-grid'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { mockWebsites } from '@/lib/mock-data'
import { Website, CATEGORIES } from '@/types/database.types'
import { Sparkles, TrendingUp, Clock } from 'lucide-react'
import { toast } from 'sonner'

export default function Home() {
  const { user } = useAuth()
  const supabase = createClient()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'latest' | 'popular' | 'views'>('latest')
  const [likedWebsites, setLikedWebsites] = useState<Set<string>>(new Set())
  const [websites, setWebsites] = useState<Website[]>(mockWebsites)
  const [loading, setLoading] = useState(false)
  const [useSupabase, setUseSupabase] = useState(false)

  // Supabase 연결 확인 및 데이터 로드
  useEffect(() => {
    const checkSupabaseAndLoadData = async () => {
      try {
        // Supabase 연결 테스트
        const { data, error } = await supabase.from('websites').select('count')

        if (!error && data !== null) {
          setUseSupabase(true)
          await loadWebsites()
          if (user) {
            await loadUserLikes()
          }
        }
      } catch (error) {
        // Supabase 연결 실패 시 mock 데이터 사용
        console.log('Using mock data (Supabase not connected)')
        setUseSupabase(false)
      }
    }

    checkSupabaseAndLoadData()
  }, [])

  useEffect(() => {
    if (useSupabase && user) {
      loadUserLikes()
    }
  }, [user, useSupabase])

  const loadWebsites = async () => {
    try {
      setLoading(true)
      const data = await getWebsites(supabase, {
        category: selectedCategory === 'all' ? undefined : selectedCategory,
        search: searchQuery || undefined,
        sortBy,
      })
      setWebsites(data)
    } catch (error: any) {
      console.error('Error loading websites:', error)
      toast.error('Failed to load websites')
    } finally {
      setLoading(false)
    }
  }

  const loadUserLikes = async () => {
    try {
      const likes = await getUserLikes(supabase, user!.id)
      setLikedWebsites(likes)
    } catch (error) {
      console.error('Error loading likes:', error)
    }
  }

  useEffect(() => {
    if (useSupabase) {
      loadWebsites()
    }
  }, [selectedCategory, sortBy, useSupabase])

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    if (useSupabase) {
      const timeoutId = setTimeout(() => {
        loadWebsites()
      }, 500)
      return () => clearTimeout(timeoutId)
    }
  }

  const handleLike = async (websiteId: string) => {
    if (!user) {
      toast.error('좋아요를 누르려면 로그인이 필요합니다')
      return
    }

    const isLiked = likedWebsites.has(websiteId)

    // Optimistic update
    setLikedWebsites((prev) => {
      const newSet = new Set(prev)
      if (isLiked) {
        newSet.delete(websiteId)
      } else {
        newSet.add(websiteId)
      }
      return newSet
    })

    if (useSupabase) {
      try {
        if (isLiked) {
          await unlikeWebsite(supabase, websiteId, user.id)
        } else {
          await likeWebsite(supabase, websiteId, user.id)
        }
      } catch (error: any) {
        console.error('Error liking website:', error)
        toast.error('좋아요 업데이트에 실패했습니다')
        // Revert optimistic update
        setLikedWebsites((prev) => {
          const newSet = new Set(prev)
          if (isLiked) {
            newSet.add(websiteId)
          } else {
            newSet.delete(websiteId)
          }
          return newSet
        })
      }
    }
  }

  const filteredAndSortedWebsites = useMemo(() => {
    if (useSupabase) {
      return websites
    }

    // Mock 데이터 필터링
    let filtered = mockWebsites

    if (searchQuery) {
      filtered = filtered.filter(
        (website) =>
          website.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          website.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          website.tags.some((tag) =>
            tag.toLowerCase().includes(searchQuery.toLowerCase())
          )
      )
    }

    if (selectedCategory !== 'all') {
      filtered = filtered.filter(
        (website) => website.category === selectedCategory
      )
    }

    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'popular':
          return b.likes_count - a.likes_count
        case 'views':
          return b.views_count - a.views_count
        case 'latest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

    return sorted
  }, [searchQuery, selectedCategory, sortBy, websites, useSupabase])

  return (
    <div className="min-h-screen bg-background">
      <Header onSearch={handleSearch} />

      {/* Hero Section */}
      <section className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="container px-4 py-16 md:py-24">
          <div className="mx-auto max-w-3xl text-center space-y-6">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl leading-relaxed">
              경상북도교육청
              <span className="block text-primary mt-4">K-Edu-Market</span>
            </h1>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/submit">
                  <Sparkles className="mr-2 h-5 w-5" />
                  사이트 등록하기
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="#gallery">사이트 둘러보기</a>
              </Button>
            </div>
            {!useSupabase && (
              <p className="text-sm text-yellow-600 dark:text-yellow-500">
                데모 모드: 샘플 데이터를 사용 중입니다. Supabase를 설정하면 전체 기능을 사용할 수 있습니다.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section id="gallery" className="container px-4 py-12">
        {/* Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
            {/* Category Tabs */}
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="flex-1">
              <TabsList className="w-full inline-flex flex-wrap h-auto gap-2 p-2">
                <TabsTrigger value="all">전체</TabsTrigger>
                {CATEGORIES.map((category) => (
                  <TabsTrigger key={category} value={category}>
                    {category}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

            {/* Sort Select */}
            <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
              <SelectTrigger className="w-full md:w-[160px]">
                <SelectValue placeholder="정렬" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="latest">
                  <div className="flex items-center">
                    <Clock className="mr-2 h-4 w-4" />
                    최신순
                  </div>
                </SelectItem>
                <SelectItem value="popular">
                  <div className="flex items-center">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    인기순
                  </div>
                </SelectItem>
                <SelectItem value="views">
                  <div className="flex items-center">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    조회순
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Results Count */}
          <div className="text-sm text-muted-foreground">
            총 {filteredAndSortedWebsites.length}개의 사이트
          </div>
        </div>

        {/* Website Grid */}
        <WebsiteGrid
          websites={filteredAndSortedWebsites}
          loading={loading}
          onLike={handleLike}
          likedWebsites={likedWebsites}
        />
      </section>

      {/* Footer */}
      <footer className="border-t py-8 mt-16">
        <div className="container px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              © 2025 경상북도교육청 K-Edu-Market
            </p>
            <div className="flex gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">
                소개
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                개인정보처리방침
              </a>
              <a href="#" className="hover:text-foreground transition-colors">
                이용약관
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}