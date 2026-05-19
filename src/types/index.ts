export type Level = 'beginner' | 'intermediate' | 'both';

export interface Category {
  id: string;
  name: string;
  icon: string;
  level: Level;
  description: string;
}

export interface ConsultationMenu {
  duration: 30 | 60;
  price: number;
  description: string;
}

export interface Review {
  id: string;
  authorName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface Consultant {
  id: string;
  name: string;
  nameKana: string;
  initials: string;
  avatarColor: string;
  level: Level;
  bio: string;
  background: string;
  specialties: string[];
  menus: ConsultationMenu[];
  rating: number;
  reviewCount: number;
  reviews: Review[];
  canSolve: string[];
  benefits: string[];
  isPopular?: boolean;
  isNew?: boolean;
}

export interface TeachFormData {
  name: string;
  email: string;
  phone: string;
  bio: string;
  background: string;
  level: Level | 'both' | '';
  categories: string[];
  menus: Partial<ConsultationMenu>[];
}
