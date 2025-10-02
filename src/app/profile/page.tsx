'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'
import { getUserWebsites, deleteWebsite } from '@/lib/supabase/queries'
import { Header } from '@/components/header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { Website } from '@/types/database.types'
import { toast } from 'sonner'
import { Plus, Trash2, ExternalLink, Eye, Heart, Loader2 } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default function ProfilePage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const supabase = createClient()

  const [websites, setWebsites] = useState<Website[]>([])
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login')
      return
    }

    if (user) {
      loadUserWebsites()
    }
  }, [user, authLoading, router])

  const loadUserWebsites = async () => {
    try {
      setLoading(true)
      const data = await getUserWebsites(supabase, user!.id)
      setWebsites(data)
    } catch (error: any) {
      console.error('Error loading websites:', error)
      toast.error('Failed to load websites')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      setDeleting(id)
      await deleteWebsite(supabase, id)
      setWebsites(websites.filter((w) => w.id !== id))
      toast.success('Website deleted successfully')
    } catch (error: any) {
      console.error('Error deleting website:', error)
      toast.error('Failed to delete website')
    } finally {
      setDeleting(null)
    }
  }

  const totalLikes = websites.reduce((sum, w) => sum + w.likes_count, 0)
  const totalViews = websites.reduce((sum, w) => sum + w.views_count, 0)

  if (authLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <div className="container px-4 py-12">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
              <Avatar className="h-24 w-24">
                <AvatarImage src={user.user_metadata.avatar_url} alt={user.user_metadata.full_name} />
                <AvatarFallback className="text-3xl">
                  {user.user_metadata.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>

              <div className="flex-1">
                <CardTitle className="text-3xl mb-2">
                  {user.user_metadata.full_name || '사용자'}
                </CardTitle>
                <CardDescription className="text-base">
                  {user.email}
                </CardDescription>

                {/* Stats */}
                <div className="flex gap-6 mt-4 text-sm">
                  <div>
                    <span className="font-semibold text-lg">{websites.length}</span>
                    <span className="text-muted-foreground ml-1">사이트</span>
                  </div>
                  <div>
                    <span className="font-semibold text-lg">{totalLikes}</span>
                    <span className="text-muted-foreground ml-1">좋아요</span>
                  </div>
                  <div>
                    <span className="font-semibold text-lg">{totalViews}</span>
                    <span className="text-muted-foreground ml-1">조회수</span>
                  </div>
                </div>
              </div>

              <Button asChild size="lg">
                <Link href="/submit">
                  <Plus className="mr-2 h-5 w-5" />
                  사이트 등록하기
                </Link>
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* My Websites */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold">내가 등록한 사이트</h2>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : websites.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <p className="text-muted-foreground mb-4">
                  아직 등록한 사이트가 없습니다
                </p>
                <Button asChild>
                  <Link href="/submit">
                    <Plus className="mr-2 h-4 w-4" />
                    첫 사이트 등록하기
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {websites.map((website) => (
                <Card key={website.id} className="overflow-hidden">
                  {website.preview_image_url && (
                    <div className="relative aspect-video bg-muted">
                      <Image
                        src={website.preview_image_url}
                        alt={website.title}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  )}

                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="line-clamp-1">{website.title}</CardTitle>
                      <Badge variant="secondary">{website.category}</Badge>
                    </div>
                    <CardDescription className="line-clamp-2">
                      {website.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-3">
                    {/* Tags */}
                    <div className="flex flex-wrap gap-1">
                      {website.tags.map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>

                    {/* Stats */}
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        <span>{website.views_count.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Heart className="h-4 w-4" />
                        <span>{website.likes_count.toLocaleString()}</span>
                      </div>
                    </div>
                  </CardContent>

                  <CardFooter className="gap-2">
                    <Button asChild variant="outline" className="flex-1">
                      <a href={website.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        방문하기
                      </a>
                    </Button>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="icon"
                          disabled={deleting === website.id}
                        >
                          {deleting === website.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>사이트 삭제</AlertDialogTitle>
                          <AlertDialogDescription>
                            "{website.title}" 사이트를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>취소</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => handleDelete(website.id)}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            삭제
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}