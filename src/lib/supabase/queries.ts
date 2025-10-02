import { WebsiteInsert, CommentInsert } from '@/types/database.types'

export async function getWebsites(supabase: any, filters?: {
  category?: string
  search?: string
  sortBy?: 'latest' | 'popular' | 'views'
  limit?: number
}) {
  let query = supabase
    .from('websites')
    .select('*')

  // 카테고리 필터
  if (filters?.category && filters.category !== 'all') {
    query = query.eq('category', filters.category)
  }

  // 검색
  if (filters?.search) {
    query = query.or(
      `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`
    )
  }

  // 정렬
  if (filters?.sortBy === 'popular') {
    query = query.order('likes_count', { ascending: false })
  } else if (filters?.sortBy === 'views') {
    query = query.order('views_count', { ascending: false })
  } else {
    query = query.order('created_at', { ascending: false })
  }

  // 제한
  if (filters?.limit) {
    query = query.limit(filters.limit)
  }

  const { data, error } = await query

  if (error) throw error
  return data
}

export async function getWebsiteById(supabase: any, id: string) {
  const { data, error } = await supabase
    .from('websites')
    .select('*')
    .eq('id', id)
    .single()

  if (error) throw error

  // 조회수 증가
  await supabase
    .from('websites')
    .update({ views_count: data.views_count + 1 })
    .eq('id', id)

  return data
}

export async function createWebsite(supabase: any, website: WebsiteInsert) {
  const { data, error } = await supabase
    .from('websites')
    .insert(website)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function updateWebsite(
  supabase: any,
  id: string,
  updates: Partial<WebsiteInsert>
) {
  const { data, error } = await supabase
    .from('websites')
    .update(updates)
    .eq('id', id)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteWebsite(supabase: any, id: string) {
  const { error } = await supabase
    .from('websites')
    .delete()
    .eq('id', id)

  if (error) throw error
}

export async function getUserWebsites(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from('websites')
    .select('*')
    .eq('creator_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function likeWebsite(supabase: any, websiteId: string, userId: string) {
  const { error } = await supabase
    .from('likes')
    .insert({ website_id: websiteId, user_id: userId })

  if (error) throw error
}

export async function unlikeWebsite(supabase: any, websiteId: string, userId: string) {
  const { error } = await supabase
    .from('likes')
    .delete()
    .eq('website_id', websiteId)
    .eq('user_id', userId)

  if (error) throw error
}

export async function getUserLikes(supabase: any, userId: string) {
  const { data, error } = await supabase
    .from('likes')
    .select('website_id')
    .eq('user_id', userId)

  if (error) throw error
  return new Set(data.map((like: any) => like.website_id))
}

export async function uploadImage(supabase: any, file: File, userId: string) {
  const fileExt = file.name.split('.').pop()
  const fileName = `${userId}/${Date.now()}.${fileExt}`

  const { data, error } = await supabase.storage
    .from('website-previews')
    .upload(fileName, file)

  if (error) throw error

  const { data: { publicUrl } } = supabase.storage
    .from('website-previews')
    .getPublicUrl(fileName)

  return publicUrl
}

// Comments functions
export async function getComments(supabase: any, websiteId: string) {
  const { data, error } = await supabase
    .from('comments')
    .select('*')
    .eq('website_id', websiteId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return data
}

export async function getCommentsCount(supabase: any, websiteId: string) {
  const { count, error } = await supabase
    .from('comments')
    .select('*', { count: 'exact', head: true })
    .eq('website_id', websiteId)

  if (error) throw error
  return count || 0
}

export async function createComment(supabase: any, comment: CommentInsert) {
  const { data, error } = await supabase
    .from('comments')
    .insert(comment)
    .select()
    .single()

  if (error) throw error
  return data
}

export async function deleteComment(supabase: any, commentId: string) {
  const { error } = await supabase
    .from('comments')
    .delete()
    .eq('id', commentId)

  if (error) throw error
}