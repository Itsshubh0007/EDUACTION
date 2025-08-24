import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Link } from 'react-router-dom';
import { 
  MessageSquare, 
  FileText, 
  Trophy, 
  TrendingUp, 
  Clock,
  BookOpen
} from 'lucide-react';
import { formatDate } from '../../lib/utils';

export function StudentDashboard() {
  const [stats, setStats] = useState({
    testsTaken: 0,
    averageScore: 0,
    totalChats: 0,
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [resultsResponse, chatsResponse, testsResponse] = await Promise.all([
        supabase
          .from('results')
          .select('*')
          .eq('student_id', profile?.id)
          .order('completed_at', { ascending: false }),
        supabase
          .from('chats')
          .select('*')
          .eq('user_id', profile?.id)
          .order('timestamp', { ascending: false })
          .limit(5),
        supabase
          .from('tests')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(3)
      ]);

      const results = resultsResponse.data || [];
      const chats = chatsResponse.data || [];
      const tests = testsResponse.data || [];

      const averageScore = results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length)
        : 0;

      const recentActivity = [
        ...results.slice(0, 3).map(r => ({
          type: 'test',
          title: `Completed test (Score: ${r.score}%)`,
          time: r.completed_at
        })),
        ...chats.slice(0, 2).map(c => ({
          type: 'chat',
          title: 'Chat with AI Tutor',
          time: c.timestamp
        }))
      ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5);

      setStats({
        testsTaken: results.length,
        averageScore,
        totalChats: chats.length,
        recentActivity
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Welcome back, {profile?.full_name}!
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Here's your learning progress and recent activity.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.testsTaken}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Tests Taken</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Trophy className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.averageScore}%
                </p>
                <p className="text-gray-600 dark:text-gray-400">Average Score</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <MessageSquare className="h-8 w-8 text-teal-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.totalChats}
                </p>
                <p className="text-gray-600 dark:text-gray-400">AI Chats</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.testsTaken > 0 ? 'Active' : 'Getting Started'}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Status</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <Link to="/student/chat">
              <Button className="w-full h-20 flex flex-col">
                <MessageSquare className="h-6 w-6 mb-2" />
                Chat with AI Tutor
              </Button>
            </Link>
            
            <Link to="/student/tests">
              <Button variant="secondary" className="w-full h-20 flex flex-col">
                <FileText className="h-6 w-6 mb-2" />
                Take a Test
              </Button>
            </Link>
            
            <Link to="/student/results">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <Trophy className="h-6 w-6 mb-2" />
                View Results
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentActivity.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400">
                No recent activity. Start by chatting with your AI tutor or taking a test!
              </p>
              <Link to="/student/chat">
                <Button className="mt-4">
                  Start Learning
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentActivity.map((activity, index) => (
                <div key={index} className="flex items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  {activity.type === 'test' ? (
                    <FileText className="h-5 w-5 text-blue-600 mr-3" />
                  ) : (
                    <MessageSquare className="h-5 w-5 text-teal-600 mr-3" />
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {activity.title}
                    </p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">
                      {formatDate(activity.time)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}