/*
  # EduAI Platform Database Schema

  1. New Tables
    - `profiles` - Extended user profiles with roles and progress data
      - `id` (uuid, primary key, references auth.users)
      - `role` (text, either 'student' or 'teacher')
      - `full_name` (text)
      - `progress_data` (jsonb, stores learning progress)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `chats` - Chat messages between students and AI tutor
      - `id` (uuid, primary key)
      - `user_id` (uuid, references profiles)
      - `message` (text, the chat message content)
      - `sender` (text, either 'student' or 'ai')
      - `timestamp` (timestamp)
    
    - `tests` - Tests created by teachers
      - `id` (uuid, primary key)
      - `teacher_id` (uuid, references profiles)
      - `title` (text)
      - `subject` (text)
      - `difficulty` (text)
      - `content` (jsonb, stores questions and options)
      - `created_at` (timestamp)
    
    - `results` - Test results and scores
      - `id` (uuid, primary key)
      - `student_id` (uuid, references profiles)
      - `test_id` (uuid, references tests)
      - `answers` (jsonb, stores student answers)
      - `score` (integer, percentage score)
      - `completed_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Add policies for users to access their own data
    - Teachers can create tests and view all student results
    - Students can only see their own data and available tests

  3. Storage
    - Create bucket for file uploads if needed
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('student', 'teacher')),
  full_name text NOT NULL,
  progress_data jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create chats table
CREATE TABLE IF NOT EXISTS chats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  message text NOT NULL,
  sender text NOT NULL CHECK (sender IN ('student', 'ai')),
  timestamp timestamptz DEFAULT now()
);

-- Create tests table
CREATE TABLE IF NOT EXISTS tests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  teacher_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  subject text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('easy', 'medium', 'hard')),
  content jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

-- Create results table
CREATE TABLE IF NOT EXISTS results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  test_id uuid NOT NULL REFERENCES tests(id) ON DELETE CASCADE,
  answers jsonb NOT NULL,
  score integer NOT NULL CHECK (score >= 0 AND score <= 100),
  completed_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE TO authenticated
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- Chats policies
CREATE POLICY "Users can view own chats" ON chats
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "Users can insert own chats" ON chats
  FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Tests policies
CREATE POLICY "Everyone can view tests" ON tests
  FOR SELECT TO authenticated
  USING (true);

CREATE POLICY "Teachers can create tests" ON tests
  FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'teacher'
    )
  );

CREATE POLICY "Teachers can update own tests" ON tests
  FOR UPDATE TO authenticated
  USING (teacher_id = auth.uid());

-- Results policies
CREATE POLICY "Students can view own results" ON results
  FOR SELECT TO authenticated
  USING (student_id = auth.uid());

CREATE POLICY "Teachers can view all results" ON results
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles 
      WHERE id = auth.uid() AND role = 'teacher'
    )
  );

CREATE POLICY "Students can insert own results" ON results
  FOR INSERT TO authenticated
  WITH CHECK (student_id = auth.uid());

-- Create storage bucket for file uploads (if needed)
INSERT INTO storage.buckets (id, name, public)
VALUES ('eduai-files', 'eduai-files', true)
ON CONFLICT (id) DO NOTHING;

-- Create function to handle profile creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user registration
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();