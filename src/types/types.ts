export type UserRole = 'user' | 'admin';
export type RoomType = 'movie' | 'music' | 'game';
export type PostType = 'text' | 'link' | 'image';
export type VoteType = 'upvote' | 'downvote';
export type CommunityRole = 'member' | 'moderator' | 'admin';

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at?: string;
}

export interface Room {
  id: string;
  code: string;
  name: string;
  type: RoomType;
  host_id: string;
  video_url: string | null;
  is_active: boolean;
  current_time: number;
  is_playing: boolean;
  created_at: string;
  updated_at: string;
}

export interface RoomParticipant {
  id: string;
  room_id: string;
  user_id: string;
  joined_at: string;
}

export interface RoomMessage {
  id: string;
  room_id: string;
  user_id: string;
  message: string;
  created_at: string;
}

export interface RoomWithHost extends Room {
  host?: Profile;
}

export interface RoomWithParticipants extends RoomWithHost {
  participants?: (RoomParticipant & { profile?: Profile })[];
  participant_count?: number;
}

export interface RoomMessageWithProfile extends RoomMessage {
  profile?: Profile;
}

// ============================================
// BLOG SYSTEM TYPES
// ============================================

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  cover_image: string | null;
  author_id: string | null;
  category: string | null;
  tags: string[] | null;
  is_published: boolean;
  published_at: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
}

export interface BlogPostWithAuthor extends BlogPost {
  author?: Profile;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  is_active: boolean;
  subscribed_at: string;
}

// ============================================
// COMMUNITY SYSTEM TYPES
// ============================================

export interface Community {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  icon_url: string | null;
  banner_url: string | null;
  creator_id: string | null;
  member_count: number;
  post_count: number;
  created_at: string;
}

export interface CommunityWithCreator extends Community {
  creator?: Profile;
}

export interface CommunityPost {
  id: string;
  community_id: string;
  author_id: string | null;
  title: string;
  content: string | null;
  post_type: PostType;
  link_url: string | null;
  image_url: string | null;
  upvotes: number;
  downvotes: number;
  comment_count: number;
  created_at: string;
  updated_at: string;
}

export interface CommunityPostWithDetails extends CommunityPost {
  author?: Profile;
  community?: Community;
  user_vote?: VoteType | null;
}

export interface PostComment {
  id: string;
  post_id: string;
  parent_comment_id: string | null;
  author_id: string | null;
  content: string;
  upvotes: number;
  downvotes: number;
  created_at: string;
  updated_at: string;
}

export interface PostCommentWithDetails extends PostComment {
  author?: Profile;
  user_vote?: VoteType | null;
  replies?: PostCommentWithDetails[];
}

export interface PostVote {
  id: string;
  post_id: string;
  user_id: string;
  vote_type: VoteType;
  created_at: string;
}

export interface CommentVote {
  id: string;
  comment_id: string;
  user_id: string;
  vote_type: VoteType;
  created_at: string;
}

export interface CommunityMember {
  id: string;
  community_id: string;
  user_id: string;
  role: CommunityRole;
  joined_at: string;
}

export interface CommunityMemberWithProfile extends CommunityMember {
  profile?: Profile;
}
