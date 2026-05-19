export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type BookingStatus = 'requested' | 'awaiting_payment' | 'confirmed' | 'completed' | 'cancelled';
export type PaymentStatusDB = 'unpaid' | 'bank_transfer_pending' | 'paid' | 'overdue' | 'cancelled' | 'refunded';
export type ConsultantLevel = 'beginner' | 'intermediate' | 'both';

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          name: string;
          email: string;
          role: 'user' | 'consultant';
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          name: string;
          email: string;
          role?: 'user' | 'consultant';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          email?: string;
          role?: 'user' | 'consultant';
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      consultants: {
        Row: {
          id: string;
          user_id: string;
          name: string;
          name_kana: string | null;
          initials: string;
          avatar_color: string;
          level: ConsultantLevel;
          bio: string;
          background: string;
          rating: number;
          review_count: number;
          is_popular: boolean;
          is_new: boolean;
          is_approved: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          name: string;
          name_kana?: string | null;
          initials: string;
          avatar_color: string;
          level: ConsultantLevel;
          bio: string;
          background: string;
          rating?: number;
          review_count?: number;
          is_popular?: boolean;
          is_new?: boolean;
          is_approved?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          name?: string;
          name_kana?: string | null;
          initials?: string;
          avatar_color?: string;
          level?: ConsultantLevel;
          bio?: string;
          background?: string;
          rating?: number;
          review_count?: number;
          is_popular?: boolean;
          is_new?: boolean;
          is_approved?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      consultant_specialties: {
        Row: {
          id: string;
          consultant_id: string;
          category_id: string;
        };
        Insert: {
          id?: string;
          consultant_id: string;
          category_id: string;
        };
        Update: {
          id?: string;
          consultant_id?: string;
          category_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'consultant_specialties_consultant_id_fkey';
            columns: ['consultant_id'];
            referencedRelation: 'consultants';
            referencedColumns: ['id'];
          }
        ];
      };
      consultation_menus: {
        Row: {
          id: string;
          consultant_id: string;
          duration: number;
          price: number;
          description: string | null;
        };
        Insert: {
          id?: string;
          consultant_id: string;
          duration: number;
          price: number;
          description?: string | null;
        };
        Update: {
          id?: string;
          consultant_id?: string;
          duration?: number;
          price?: number;
          description?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'consultation_menus_consultant_id_fkey';
            columns: ['consultant_id'];
            referencedRelation: 'consultants';
            referencedColumns: ['id'];
          }
        ];
      };
      consultant_availability: {
        Row: {
          id: string;
          consultant_id: string;
          date: string;
          time_slot: string;
        };
        Insert: {
          id?: string;
          consultant_id: string;
          date: string;
          time_slot: string;
        };
        Update: {
          id?: string;
          consultant_id?: string;
          date?: string;
          time_slot?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'consultant_availability_consultant_id_fkey';
            columns: ['consultant_id'];
            referencedRelation: 'consultants';
            referencedColumns: ['id'];
          }
        ];
      };
      bookings: {
        Row: {
          id: string;
          consultant_id: string;
          user_id: string;
          menu_duration: number;
          menu_price: number;
          scheduled_date: string;
          scheduled_time: string;
          concern: string | null;
          goal: string | null;
          status: BookingStatus;
          payment_type: 'prepay' | 'postpay';
          created_at: string;
        };
        Insert: {
          id?: string;
          consultant_id: string;
          user_id: string;
          menu_duration: number;
          menu_price: number;
          scheduled_date: string;
          scheduled_time: string;
          concern?: string | null;
          goal?: string | null;
          status?: BookingStatus;
          payment_type?: 'prepay' | 'postpay';
          created_at?: string;
        };
        Update: {
          id?: string;
          consultant_id?: string;
          user_id?: string;
          menu_duration?: number;
          menu_price?: number;
          scheduled_date?: string;
          scheduled_time?: string;
          concern?: string | null;
          goal?: string | null;
          status?: BookingStatus;
          payment_type?: 'prepay' | 'postpay';
          created_at?: string;
        };
        Relationships: [];
      };
      payments: {
        Row: {
          id: string;
          booking_id: string;
          user_id: string;
          consultant_id: string;
          amount: number;
          payment_method: string;
          payment_status: PaymentStatusDB;
          bank_transfer_deadline: string | null;
          paid_at: string | null;
          admin_memo: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          booking_id: string;
          user_id: string;
          consultant_id: string;
          amount: number;
          payment_method?: string;
          payment_status?: PaymentStatusDB;
          bank_transfer_deadline?: string | null;
          paid_at?: string | null;
          admin_memo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          booking_id?: string;
          user_id?: string;
          consultant_id?: string;
          amount?: number;
          payment_method?: string;
          payment_status?: PaymentStatusDB;
          bank_transfer_deadline?: string | null;
          paid_at?: string | null;
          admin_memo?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'payments_booking_id_fkey';
            columns: ['booking_id'];
            referencedRelation: 'bookings';
            referencedColumns: ['id'];
          }
        ];
      };
      reviews: {
        Row: {
          id: string;
          consultant_id: string;
          user_id: string;
          author_name: string;
          rating: number;
          comment: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          consultant_id: string;
          user_id: string;
          author_name: string;
          rating: number;
          comment: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          consultant_id?: string;
          user_id?: string;
          author_name?: string;
          rating?: number;
          comment?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reviews_consultant_id_fkey';
            columns: ['consultant_id'];
            referencedRelation: 'consultants';
            referencedColumns: ['id'];
          }
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
