'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { createClient } from '@/lib/supabase/client'
import { getComments, createComment, deleteComment } from '@/lib/supabase/queries'
import { Comment } from '@/types/database.types'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { MessageSquare, Trash2, Reply } from 'lucide-react'
import { toast } from 'sonner'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'

interface CommentsSectionProps {
  websiteId: string
  onCommentChange?: () => void
}

export function CommentsSection({ websiteId, onCommentChange }: CommentsSectionProps) {
  const { user } = useAuth()
  const supabase = createClient()
  const [comments, setComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [newComment, setNewComment] = useState('')
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState('')

  useEffect(() => {
    loadComments()
  }, [websiteId])

  const loadComments = async () => {
    try {
      setLoading(true)
      const data = await getComments(supabase, websiteId)
      setComments(data)
      onCommentChange?.()
    } catch (error) {
      console.error('댓글 로드 실패:', error)
      toast.error('댓글을 불러올 수 없습니다')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitComment = async () => {
    if (!user) {
      toast.error('댓글을 작성하려면 로그인이 필요합니다')
      return
    }

    if (!newComment.trim()) {
      toast.error('댓글 내용을 입력해주세요')
      return
    }

    try {
      await createComment(supabase, {
        website_id: websiteId,
        user_id: user.id,
        user_name: user.user_metadata.full_name || user.email || '익명',
        user_avatar_url: user.user_metadata.avatar_url || null,
        content: newComment.trim(),
      })

      setNewComment('')
      await loadComments()
      toast.success('댓글이 등록되었습니다')
    } catch (error) {
      console.error('댓글 등록 실패:', error)
      toast.error('댓글 등록에 실패했습니다')
    }
  }

  const handleSubmitReply = async (parentId: string) => {
    if (!user) {
      toast.error('답글을 작성하려면 로그인이 필요합니다')
      return
    }

    if (!replyContent.trim()) {
      toast.error('답글 내용을 입력해주세요')
      return
    }

    try {
      await createComment(supabase, {
        website_id: websiteId,
        user_id: user.id,
        user_name: user.user_metadata.full_name || user.email || '익명',
        user_avatar_url: user.user_metadata.avatar_url || null,
        content: replyContent.trim(),
        parent_id: parentId,
      })

      setReplyContent('')
      setReplyingTo(null)
      await loadComments()
      toast.success('답글이 등록되었습니다')
    } catch (error) {
      console.error('답글 등록 실패:', error)
      toast.error('답글 등록에 실패했습니다')
    }
  }

  const handleDeleteComment = async (commentId: string) => {
    if (!user) return

    if (!confirm('정말 이 댓글을 삭제하시겠습니까?')) {
      return
    }

    try {
      await deleteComment(supabase, commentId)
      await loadComments()
      toast.success('댓글이 삭제되었습니다')
    } catch (error) {
      console.error('댓글 삭제 실패:', error)
      toast.error('댓글 삭제에 실패했습니다')
    }
  }

  const rootComments = comments.filter((c) => !c.parent_id)
  const getReplies = (commentId: string) =>
    comments.filter((c) => c.parent_id === commentId)

  const CommentItem = ({ comment, isReply = false }: { comment: Comment; isReply?: boolean }) => {
    const replies = getReplies(comment.id)
    const isOwner = user?.id === comment.user_id

    return (
      <div className={`${isReply ? 'ml-12' : ''}`}>
        <div className="flex gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={comment.user_avatar_url || undefined} />
            <AvatarFallback>{comment.user_name[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{comment.user_name}</span>
              <span className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(comment.created_at), {
                  addSuffix: true,
                  locale: ko,
                })}
              </span>
            </div>
            <p className="text-sm whitespace-pre-wrap">{comment.content}</p>
            <div className="flex gap-2">
              {!isReply && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setReplyingTo(comment.id)}
                  className="h-7 text-xs"
                >
                  <Reply className="h-3 w-3 mr-1" />
                  답글
                </Button>
              )}
              {isOwner && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDeleteComment(comment.id)}
                  className="h-7 text-xs text-destructive hover:text-destructive"
                >
                  <Trash2 className="h-3 w-3 mr-1" />
                  삭제
                </Button>
              )}
            </div>

            {replyingTo === comment.id && (
              <div className="mt-3 space-y-2">
                <Textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="답글을 입력하세요..."
                  className="min-h-[80px]"
                />
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleSubmitReply(comment.id)}>
                    답글 등록
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setReplyingTo(null)
                      setReplyContent('')
                    }}
                  >
                    취소
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

        {replies.length > 0 && (
          <div className="mt-4 space-y-4">
            {replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} isReply />
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="h-5 w-5" />
        <h3 className="font-semibold">댓글 {comments.length}개</h3>
      </div>

      {/* 댓글 작성 폼 */}
      {user ? (
        <div className="space-y-3">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="댓글을 입력하세요..."
            className="min-h-[100px]"
          />
          <Button onClick={handleSubmitComment}>댓글 등록</Button>
        </div>
      ) : (
        <div className="text-sm text-muted-foreground border rounded-lg p-4 text-center">
          댓글을 작성하려면 로그인이 필요합니다
        </div>
      )}

      {/* 댓글 목록 */}
      <div className="space-y-6">
        {loading ? (
          <div className="text-center text-sm text-muted-foreground py-8">
            댓글을 불러오는 중...
          </div>
        ) : rootComments.length === 0 ? (
          <div className="text-center text-sm text-muted-foreground py-8">
            아직 댓글이 없습니다. 첫 댓글을 작성해보세요!
          </div>
        ) : (
          rootComments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))
        )}
      </div>
    </div>
  )
}
