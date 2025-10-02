'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Website } from '@/types/database.types'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Heart, Eye, ExternalLink, Info, MessageSquare } from 'lucide-react'
import { useState, useEffect } from 'react'
import { WebsiteDetailDialog } from './website-detail-dialog'
import { createClient } from '@/lib/supabase/client'
import { getCommentsCount } from '@/lib/supabase/queries'

interface WebsiteCardProps {
  website: Website
  onLike?: (websiteId: string) => void
  isLiked?: boolean
}

export function WebsiteCard({ website, onLike, isLiked = false }: WebsiteCardProps) {
  const supabase = createClient()
  const [showDetail, setShowDetail] = useState(false)
  const [liked, setLiked] = useState(isLiked)
  const [likesCount, setLikesCount] = useState(website.likes_count)
  const [commentsCount, setCommentsCount] = useState(0)

  useEffect(() => {
    loadCommentsCount()
  }, [website.id])

  const loadCommentsCount = async () => {
    try {
      const count = await getCommentsCount(supabase, website.id)
      setCommentsCount(count)
    } catch (error) {
      // Supabase 연결 실패 시 무시 (댓글 수 0으로 표시)
      setCommentsCount(0)
    }
  }

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    setLiked(!liked)
    setLikesCount(liked ? likesCount - 1 : likesCount + 1)
    onLike?.(website.id)
  }

  const handleCardClick = () => {
    setShowDetail(true)
  }

  return (
    <>
      <Card className="group overflow-hidden transition-all hover:shadow-lg">
        <div className="relative aspect-video overflow-hidden bg-white cursor-pointer" onClick={handleCardClick}>
          {website.preview_image_url ? (
            <Image
              src={website.preview_image_url}
              alt={website.title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          ) : (
            <div className="relative w-full h-full overflow-hidden">
              <iframe
                src={website.url}
                className="absolute inset-0 w-full h-full pointer-events-none border-0"
                style={{
                  transform: 'scale(0.25)',
                  transformOrigin: 'top left',
                  width: '400%',
                  height: '400%',
                }}
                title={website.title}
                sandbox="allow-scripts allow-same-origin"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/30 pointer-events-none" />
            </div>
          )}

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/60 opacity-0 transition-opacity group-hover:opacity-100 flex items-center justify-center gap-2">
            <Button size="sm" variant="secondary" asChild onClick={(e) => e.stopPropagation()}>
              <a href={website.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                사이트 방문
              </a>
            </Button>
            <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); setShowDetail(true); }}>
              <Info className="h-4 w-4 mr-2" />
              상세보기
            </Button>
          </div>
        </div>

        <CardContent className="p-4">
          <div className="mb-2 flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg line-clamp-1 cursor-pointer hover:text-primary" onClick={handleCardClick}>
              {website.title}
            </h3>
            <Badge variant="secondary" className="shrink-0">
              {website.category}
            </Badge>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {website.description}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1 mb-3">
            {website.tags.slice(0, 3).map((tag, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {tag}
              </Badge>
            ))}
            {website.tags.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{website.tags.length - 3}
              </Badge>
            )}
          </div>

          {/* Creator */}
          <div className="flex items-center gap-2">
            <Avatar className="h-6 w-6">
              <AvatarImage src={website.creator_avatar_url || undefined} alt={website.creator_name || 'Anonymous'} />
              <AvatarFallback className="text-xs">
                {website.creator_name?.charAt(0) || 'A'}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm text-muted-foreground">
              {website.creator_name || 'Anonymous'}
            </span>
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 flex items-center justify-between">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">
              <Eye className="h-4 w-4" />
              <span>{website.views_count.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <Heart className={`h-4 w-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>{likesCount.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="h-4 w-4" />
              <span>{commentsCount.toLocaleString()}</span>
            </div>
          </div>

          <Button
            size="sm"
            variant={liked ? 'default' : 'outline'}
            onClick={handleLike}
            className="gap-1"
          >
            <Heart className={`h-4 w-4 ${liked ? 'fill-current' : ''}`} />
            {liked ? '좋아요' : '좋아요'}
          </Button>
        </CardFooter>
      </Card>

      <WebsiteDetailDialog
        website={website}
        open={showDetail}
        onOpenChange={setShowDetail}
        onLike={handleLike}
        isLiked={liked}
        onCommentChange={loadCommentsCount}
      />
    </>
  )
}