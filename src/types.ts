export type Profile = {
  id: string;
  username: string;
  full_name?: string;
  avatar_url?: string;
  bio?: string;
  points: number;
  level: number;
  created_at: any;
  role?: 'user' | 'admin';
};

export type Dare = {
  id: string;
  creator_id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'legendary';
  category: 'funny' | 'social' | 'fitness' | 'skill';
  reward_points: number;
  is_public: boolean;
  expires_at?: any;
  created_at: any;
  creator?: Profile;
};

export type DareAttempt = {
  id: string;
  dare_id: string;
  user_id: string;
  status: 'accepted' | 'completed' | 'failed' | 'expired';
  proof_url?: string;
  proof_text?: string;
  completed_at?: any;
  created_at: any;
  dare?: Dare;
  user?: Profile;
};

export type Comment = {
  id: string;
  dare_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user?: Profile;
};

export type Like = {
  id: string;
  dare_id: string;
  user_id: string;
  created_at: string;
};
