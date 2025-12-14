import { supabase } from './supabase';
import type { 
  Room, 
  RoomWithHost, 
  RoomWithParticipants, 
  Profile, 
  RoomType, 
  RoomMessageWithProfile,
  BlogPost,
  BlogPostWithAuthor,
  NewsletterSubscriber,
  Community,
  CommunityPost,
  CommunityPostWithDetails,
  PostComment,
  PostCommentWithDetails,
  VoteType
} from '@/types/types';

// Helper function to generate room code on client side
const generateRoomCodeClientSide = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let result = '';
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// Helper function to check if room code exists
const checkRoomCodeExists = async (code: string): Promise<boolean> => {
  const { data, error } = await supabase
    .from('rooms')
    .select('id')
    .eq('code', code)
    .maybeSingle();
  
  if (error) throw error;
  return !!data;
};

// Generate unique room code
const generateUniqueRoomCode = async (): Promise<string> => {
  let code: string;
  let exists: boolean;
  let attempts = 0;
  const maxAttempts = 10;

  do {
    code = generateRoomCodeClientSide();
    exists = await checkRoomCodeExists(code);
    attempts++;
    
    if (attempts >= maxAttempts) {
      throw new Error('Failed to generate unique room code after multiple attempts');
    }
  } while (exists);

  return code;
};

// Profile APIs
export const getProfile = async (userId: string): Promise<Profile | null> => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getCurrentUserProfile = async (): Promise<Profile | null> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  return getProfile(user.id);
};

export const ensureProfile = async (userId: string, email?: string): Promise<Profile> => {
  // First try to get existing profile
  const existing = await getProfile(userId);
  if (existing) return existing;

  // If no profile exists, create one with auto-generated name using RPC
  console.log('Creating new profile for user:', userId, 'with email:', email);
  
  const { data, error } = await supabase.rpc('upsert_user_profile', {
    p_user_id: userId,
    p_email: email || '',
    p_display_name: null, // Will auto-generate random name
    p_username: null,
  });

  if (error) {
    console.error('Create profile error:', error);
    throw new Error(`Failed to create profile: ${error.message}`);
  }
  
  if (!data) {
    throw new Error('Profile creation returned no data');
  }
  
  console.log('Profile created successfully with auto-generated name:', data);
  return data as Profile;
};

export const updateProfile = async (userId: string, updates: Partial<Profile>): Promise<Profile> => {
  console.log('Updating profile with RPC function:', { userId, updates });
  
  // Get user email from Firebase
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email || updates.email || '';
  
  // Use RPC function that handles both insert and update
  const { data, error } = await supabase.rpc('upsert_user_profile', {
    p_user_id: userId,
    p_email: email,
    p_display_name: updates.display_name || null,
    p_username: updates.username || null,
  });

  if (error) {
    console.error('Update profile RPC error:', error);
    throw new Error(`Failed to update profile: ${error.message}`);
  }
  
  if (!data) {
    throw new Error('Profile update returned no data');
  }
  
  console.log('Profile updated successfully via RPC:', data);
  return data as Profile;
};

// Room APIs
export const createRoom = async (name: string, type: RoomType, videoUrl?: string): Promise<RoomWithParticipants> => {
  const { data: { user } } = await supabase.auth.getUser();

  // Try to ensure profile exists (non-blocking)
  if (user) {
    ensureProfile(user.id, user.email || undefined).catch(err => {
      console.log("Profile creation skipped during room creation:", err);
      // Don't block room creation if profile fails
    });
  }

  // Try to use RPC first, fallback to client-side generation
  let roomCode: string;
  try {
    const { data: codeData, error: codeError } = await supabase.rpc('generate_room_code');
    if (codeError) throw codeError;
    roomCode = codeData;
  } catch (rpcError) {
    console.warn('RPC generate_room_code failed, using client-side generation:', rpcError);
    roomCode = await generateUniqueRoomCode();
  }

  const { data, error } = await supabase
    .from('rooms')
    .insert({
      code: roomCode,
      name,
      type,
      host_id: user?.id || null,
      video_url: videoUrl || null,
    })
    .select()
    .single();

  if (error) throw error;

  // Auto-join the host to the room
  await joinRoom(data.id);

  // Return the room with participants
  const roomWithParticipants = await getRoomWithParticipants(data.id);
  return roomWithParticipants;
};

export const getRoom = async (roomId: string): Promise<RoomWithHost | null> => {
  const { data, error } = await supabase
    .from('rooms')
    .select(`
      *,
      host:profiles!rooms_host_id_fkey(*)
    `)
    .eq('id', roomId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getRoomByCode = async (code: string): Promise<RoomWithHost | null> => {
  const { data, error } = await supabase
    .from('rooms')
    .select(`
      *,
      host:profiles!rooms_host_id_fkey(*)
    `)
    .eq('code', code.toUpperCase())
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const getRoomWithParticipants = async (roomId: string): Promise<RoomWithParticipants | null> => {
  const { data, error } = await supabase
    .from('rooms')
    .select(`
      *,
      host:profiles!rooms_host_id_fkey(*),
      room_participants(
        *,
        profile:profiles(*)
      )
    `)
    .eq('id', roomId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  return {
    ...data,
    participants: data.room_participants || [],
    participant_count: data.room_participants?.length || 0,
  };
};

export const getActiveRooms = async (type?: RoomType): Promise<RoomWithHost[]> => {
  let query = supabase
    .from('rooms')
    .select(`
      *,
      host:profiles!rooms_host_id_fkey(*)
    `)
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (type) {
    query = query.eq('type', type);
  }

  const { data, error } = await query;

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const updateRoom = async (roomId: string, updates: Partial<Room>): Promise<Room> => {
  const { data, error } = await supabase
    .from('rooms')
    .update(updates)
    .eq('id', roomId)
    .select()
    .single();

  if (error) throw error;
  return data;
};

export const updateRoomPlayback = async (
  roomId: string,
  isPlaying: boolean,
  currentTime: number
): Promise<Room> => {
  return updateRoom(roomId, {
    is_playing: isPlaying,
    current_time: currentTime,
  });
};

export const deleteRoom = async (roomId: string): Promise<void> => {
  const { error } = await supabase
    .from('rooms')
    .delete()
    .eq('id', roomId);

  if (error) throw error;
};

// Room Participant APIs
export const joinRoom = async (roomId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  // Only add to participants if user is authenticated
  if (!user) return;

  // Ensure profile exists before joining room
  await ensureProfile(user.id, user.email || undefined);

  const { error } = await supabase
    .from('room_participants')
    .insert({
      room_id: roomId,
      user_id: user.id,
    });

  if (error && error.code !== '23505') {
    throw error;
  }
};

export const joinRoomByCode = async (roomCode: string): Promise<RoomWithParticipants> => {
  // First, find the room by code
  const { data: room, error: roomError } = await supabase
    .from('rooms')
    .select('id')
    .eq('code', roomCode)
    .maybeSingle();

  if (roomError) throw roomError;
  if (!room) throw new Error('Room not found');

  // Join the room
  await joinRoom(room.id);

  // Return the room with participants
  const roomWithParticipants = await getRoomWithParticipants(room.id);
  return roomWithParticipants;
};

export const leaveRoom = async (roomId: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  // Only remove from participants if user is authenticated
  if (!user) return;

  const { error } = await supabase
    .from('room_participants')
    .delete()
    .eq('room_id', roomId)
    .eq('user_id', user.id);

  if (error) throw error;
};

export const getRoomParticipants = async (roomId: string) => {
  const { data, error } = await supabase
    .from('room_participants')
    .select(`
      *,
      profile:profiles(*)
    `)
    .eq('room_id', roomId)
    .order('joined_at', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

export const isUserInRoom = async (roomId: string): Promise<boolean> => {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;

  const { data, error } = await supabase
    .from('room_participants')
    .select('id')
    .eq('room_id', roomId)
    .eq('user_id', user.id)
    .maybeSingle();

  if (error) return false;
  return !!data;
};

// Chat Message APIs
export const sendMessage = async (roomId: string, message: string): Promise<void> => {
  const { data: { user } } = await supabase.auth.getUser();
  
  // For anonymous users, we'll still allow sending messages but with null user_id
  const { error } = await supabase
    .from('room_messages')
    .insert({
      room_id: roomId,
      user_id: user?.id || null,
      message: message.trim(),
    });

  if (error) throw error;
};

export const getRoomMessages = async (roomId: string, limit: number = 50): Promise<RoomMessageWithProfile[]> => {
  const { data, error } = await supabase
    .from('room_messages')
    .select(`
      *,
      profile:profiles!user_id(*)
    `)
    .eq('room_id', roomId)
    .order('created_at', { ascending: true })
    .limit(limit);

  if (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
  
  console.log('getRoomMessages raw data:', data);
  return Array.isArray(data) ? data : [];
};

// ============================================
// BLOG SYSTEM APIs
// ============================================

// Get all published blog posts
export const getBlogPosts = async (limit = 50): Promise<BlogPostWithAuthor[]> => {
  const { data, error } = await supabase
    .from('blog_posts')
    .select(`
      *,
      author:profiles!author_id(*)
    `)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Get blog post by slug
export const getBlogPostBySlug = async (slug: string): Promise<BlogPostWithAuthor | null> => {
  const { data, error } = await supabase
    .from('blog_posts')
    .select(`
      *,
      author:profiles!author_id(*)
    `)
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) throw error;
  
  // Increment view count
  if (data) {
    await supabase
      .from('blog_posts')
      .update({ view_count: (data.view_count || 0) + 1 })
      .eq('id', data.id);
  }
  
  return data;
};

// Get blog posts by category
export const getBlogPostsByCategory = async (category: string, limit = 20): Promise<BlogPostWithAuthor[]> => {
  const { data, error } = await supabase
    .from('blog_posts')
    .select(`
      *,
      author:profiles!author_id(*)
    `)
    .eq('is_published', true)
    .eq('category', category)
    .order('published_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Subscribe to newsletter
export const subscribeToNewsletter = async (email: string): Promise<NewsletterSubscriber> => {
  const { data, error } = await supabase
    .from('newsletter_subscribers')
    .insert({ email })
    .select()
    .single();

  if (error) throw error;
  return data;
};

// ============================================
// COMMUNITY SYSTEM APIs
// ============================================

// Get all communities
export const getCommunities = async (): Promise<Community[]> => {
  const { data, error } = await supabase
    .from('communities')
    .select('*')
    .order('member_count', { ascending: false });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Get community by name
export const getCommunityByName = async (name: string): Promise<Community | null> => {
  const { data, error } = await supabase
    .from('communities')
    .select('*')
    .eq('name', name)
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Create community
export const createCommunity = async (community: {
  name: string;
  display_name: string;
  description?: string;
  icon_url?: string;
  banner_url?: string;
  creator_id?: string;
}): Promise<Community> => {
  const { data, error } = await supabase
    .from('communities')
    .insert(community)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Get posts for a community
export const getCommunityPosts = async (
  communityId: string, 
  limit = 50
): Promise<CommunityPostWithDetails[]> => {
  const { data, error } = await supabase
    .from('community_posts')
    .select(`
      *,
      author:profiles!author_id(*),
      community:communities!community_id(*)
    `)
    .eq('community_id', communityId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Get all posts (for feed)
export const getAllPosts = async (limit = 50): Promise<CommunityPostWithDetails[]> => {
  const { data, error } = await supabase
    .from('community_posts')
    .select(`
      *,
      author:profiles!author_id(*),
      community:communities!community_id(*)
    `)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Get post by ID
export const getPostById = async (postId: string): Promise<CommunityPostWithDetails | null> => {
  const { data, error } = await supabase
    .from('community_posts')
    .select(`
      *,
      author:profiles!author_id(*),
      community:communities!community_id(*)
    `)
    .eq('id', postId)
    .maybeSingle();

  if (error) throw error;
  return data;
};

// Create post
export const createPost = async (post: {
  community_id: string;
  author_id?: string;
  title: string;
  content?: string;
  post_type?: 'text' | 'link' | 'image';
  link_url?: string;
  image_url?: string;
}): Promise<CommunityPost> => {
  const { data, error } = await supabase
    .from('community_posts')
    .insert(post)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Get comments for a post
export const getPostComments = async (postId: string): Promise<PostCommentWithDetails[]> => {
  const { data, error } = await supabase
    .from('post_comments')
    .select(`
      *,
      author:profiles!author_id(*)
    `)
    .eq('post_id', postId)
    .is('parent_comment_id', null)
    .order('created_at', { ascending: true });

  if (error) throw error;
  
  const comments = Array.isArray(data) ? data : [];
  
  // Get replies for each comment
  for (const comment of comments) {
    const replies = await getCommentReplies(comment.id);
    comment.replies = replies;
  }
  
  return comments;
};

// Get replies for a comment
export const getCommentReplies = async (commentId: string): Promise<PostCommentWithDetails[]> => {
  const { data, error } = await supabase
    .from('post_comments')
    .select(`
      *,
      author:profiles!author_id(*)
    `)
    .eq('parent_comment_id', commentId)
    .order('created_at', { ascending: true });

  if (error) throw error;
  return Array.isArray(data) ? data : [];
};

// Create comment
export const createComment = async (comment: {
  post_id: string;
  author_id?: string;
  content: string;
  parent_comment_id?: string;
}): Promise<PostComment> => {
  const { data, error } = await supabase
    .from('post_comments')
    .insert(comment)
    .select()
    .single();

  if (error) throw error;
  return data;
};

// Vote on post
export const voteOnPost = async (
  postId: string,
  userId: string,
  voteType: VoteType
): Promise<void> => {
  // Check if user already voted
  const { data: existingVote } = await supabase
    .from('post_votes')
    .select('*')
    .eq('post_id', postId)
    .eq('user_id', userId)
    .maybeSingle();

  if (existingVote) {
    // Update existing vote
    if (existingVote.vote_type === voteType) {
      // Remove vote if clicking same button
      const { error } = await supabase
        .from('post_votes')
        .delete()
        .eq('id', existingVote.id);
      
      if (error) throw error;
    } else {
      // Change vote type
      const { error } = await supabase
        .from('post_votes')
        .update({ vote_type: voteType })
        .eq('id', existingVote.id);
      
      if (error) throw error;
    }
  } else {
    // Create new vote
    const { error } = await supabase
      .from('post_votes')
      .insert({ post_id: postId, user_id: userId, vote_type: voteType });
    
    if (error) throw error;
  }
};

// Vote on comment
export const voteOnComment = async (
  commentId: string,
  userId: string,
  voteType: VoteType
): Promise<void> => {
  // Check if user already voted
  const { data: existingVote } = await supabase
    .from('comment_votes')
    .select('*')
    .eq('comment_id', commentId)
    .eq('user_id', userId)
    .maybeSingle();

  if (existingVote) {
    // Update existing vote
    if (existingVote.vote_type === voteType) {
      // Remove vote if clicking same button
      const { error } = await supabase
        .from('comment_votes')
        .delete()
        .eq('id', existingVote.id);
      
      if (error) throw error;
    } else {
      // Change vote type
      const { error } = await supabase
        .from('comment_votes')
        .update({ vote_type: voteType })
        .eq('id', existingVote.id);
      
      if (error) throw error;
    }
  } else {
    // Create new vote
    const { error } = await supabase
      .from('comment_votes')
      .insert({ comment_id: commentId, user_id: userId, vote_type: voteType });
    
    if (error) throw error;
  }
};

// Join community
export const joinCommunity = async (communityId: string, userId: string): Promise<void> => {
  const { error } = await supabase
    .from('community_members')
    .insert({ community_id: communityId, user_id: userId });

  if (error) throw error;
};

// Leave community
export const leaveCommunity = async (communityId: string, userId: string): Promise<void> => {
  const { error } = await supabase
    .from('community_members')
    .delete()
    .eq('community_id', communityId)
    .eq('user_id', userId);

  if (error) throw error;
};

// Check if user is member of community
export const isUserMemberOfCommunity = async (
  communityId: string, 
  userId: string
): Promise<boolean> => {
  const { data, error } = await supabase
    .from('community_members')
    .select('id')
    .eq('community_id', communityId)
    .eq('user_id', userId)
    .maybeSingle();

  if (error) throw error;
  return !!data;
};
