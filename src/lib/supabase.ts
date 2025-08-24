import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          role: 'student' | 'teacher';
          full_name: string;
          progress_data: any;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          role: 'student' | 'teacher';
          full_name: string;
          progress_data?: any;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          role?: 'student' | 'teacher';
          full_name?: string;
          progress_data?: any;
          created_at?: string;
          updated_at?: string;
        };
      };
      chats: {
        Row: {
          id: string;
          user_id: string;
          message: string;
          sender: 'student' | 'ai';
          timestamp: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          message: string;
          sender: 'student' | 'ai';
          timestamp?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          message?: string;
          sender?: 'student' | 'ai';
          timestamp?: string;
        };
      };
      tests: {
        Row: {
          id: string;
          teacher_id: string;
          title: string;
          subject: string;
          difficulty: 'easy' | 'medium' | 'hard';
          content: any;
          created_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          title: string;
          subject: string;
          difficulty: 'easy' | 'medium' | 'hard';
          content: any;
          created_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          title?: string;
          subject?: string;
          difficulty?: 'easy' | 'medium' | 'hard';
          content?: any;
          created_at?: string;
        };
      };
      results: {
        Row: {
          id: string;
          student_id: string;
          test_id: string;
          answers: any;
          score: number;
          completed_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          test_id: string;
          answers: any;
          score: number;
          completed_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          test_id?: string;
          answers?: any;
          score?: number;
          completed_at?: string;
        };
      };
    };
  };
};