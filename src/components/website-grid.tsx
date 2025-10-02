'use client'

import { Website } from '@/types/database.types'
import { WebsiteCard } from './website-card'
import { Skeleton } from './ui/skeleton'

interface WebsiteGridProps {
  websites: Website[]
  loading?: boolean
  onLike?: (websiteId: string) => void
  likedWebsites?: Set<string>
}

export function WebsiteGrid({ websites, loading, onLike, likedWebsites }: WebsiteGridProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <Skeleton className="aspect-video w-full" />
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        ))}
      </div>
    )
  }

  if (websites.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-lg font-medium text-muted-foreground">등록된 사이트가 없습니다</p>
        <p className="text-sm text-muted-foreground mt-2">
          다른 필터나 검색어를 시도해보세요
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {websites.map((website) => (
        <WebsiteCard
          key={website.id}
          website={website}
          onLike={onLike}
          isLiked={likedWebsites?.has(website.id)}
        />
      ))}
    </div>
  )
}