'use client'

import Image from 'next/image'
import { Website } from '@/types/database.types'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Heart, Eye, ExternalLink, Share2 } from 'lucide-react'
import { toast } from 'sonner'
import { CommentsSection } from '@/components/comments-section'
import { Separator } from '@/components/ui/separator'

interface WebsiteDetailDialogProps {
  website: Website
  open: boolean
  onOpenChange: (open: boolean) => void
  onLike: (e: React.MouseEvent) => void
  isLiked: boolean
  onCommentChange?: () => void
}

export function WebsiteDetailDialog({
  website,
  open,
  onOpenChange,
  onLike,
  isLiked,
  onCommentChange,
}: WebsiteDetailDialogProps) {
  const handleShare = () => {
    const url = `${window.location.origin}/?site=${website.id}`
    navigator.clipboard.writeText(url)
    toast.success('링크가 클립보드에 복사되었습니다!')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">{website.title}</DialogTitle>
          <DialogDescription>
            <Badge variant="secondary" className="mt-2">
              {website.category}
            </Badge>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Live Site Preview with iframe */}
          <div>
            <h3 className="font-semibold mb-2">사이트 미리보기</h3>
            <div className="relative aspect-video overflow-hidden rounded-lg border bg-muted">
              <iframe
                src={website.url}
                className="w-full h-full"
                title={website.title}
                sandbox="allow-scripts allow-same-origin"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="font-semibold mb-2">설명</h3>
            <p className="text-muted-foreground">{website.description}</p>
          </div>

          {/* Tags */}
          <div>
            <h3 className="font-semibold mb-2">태그</h3>
            <div className="flex flex-wrap gap-2">
              {website.tags.map((tag, index) => (
                <Badge key={index} variant="outline">
                  {tag}
                </Badge>
              ))}
            </div>
          </div>

          {/* Creator */}
          <div>
            <h3 className="font-semibold mb-2">등록자</h3>
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage
                  src={website.creator_avatar_url || undefined}
                  alt={website.creator_name || '익명'}
                />
                <AvatarFallback>
                  {website.creator_name?.charAt(0) || 'A'}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{website.creator_name || '익명'}</p>
                <p className="text-sm text-muted-foreground">
                  {new Date(website.created_at).toLocaleDateString('ko-KR', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              <span>조회수 {website.views_count.toLocaleString()}</span>
            </div>
            <div className="flex items-center gap-2">
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
              <span>좋아요 {website.likes_count.toLocaleString()}</span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button asChild className="flex-1">
              <a href={website.url} target="_blank" rel="noopener noreferrer">
                <ExternalLink className="mr-2 h-4 w-4" />
                사이트 방문하기
              </a>
            </Button>
            <Button
              variant={isLiked ? 'default' : 'outline'}
              onClick={onLike}
              className="gap-2"
            >
              <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
              좋아요
            </Button>
            <Button variant="outline" size="icon" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>

          {/* Comments Section */}
          <Separator />
          <CommentsSection websiteId={website.id} onCommentChange={onCommentChange} />
        </div>
      </DialogContent>
    </Dialog>
  )
}