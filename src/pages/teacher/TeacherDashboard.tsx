import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { Card, CardHeader, CardTitle, CardContent } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Link } from 'react-router-dom';
import { 
  Users, 
  FileText, 
  BarChart3, 
  PlusCircle,
  TrendingUp,
  AlertTriangle,
  BookOpen
} from 'lucide-react';
import { formatDate } from '../../lib/utils';

export function TeacherDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTests: 0,
    totalResults: 0,
    averageScore: 0,
    recentTests: [],
    recentResults: []
  });
  const [loading, setLoading] = useState(true);
  const { profile } = useAuth();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [studentsResponse, testsResponse, resultsResponse] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('role', 'student'),
        supabase
          .from('tests')
          .select('*')
          .eq('teacher_id', profile?.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('results')
          .select('*, profiles(full_name), tests(title)')
          .order('completed_at', { ascending: false })
          .limit(10)
      ]);

      const students = studentsResponse.data || [];
      const tests = testsResponse.data || [];
      const results = resultsResponse.data || [];

      const averageScore = results.length > 0
        ? Math.round(results.reduce((sum, r) => sum + r.score, 0) / results.length)
        : 0;

      setStats({
        totalStudents: students.length,
        totalTests: tests.length,
        totalResults: results.length,
        averageScore,
        recentTests: tests.slice(0, 5),
        recentResults: results.slice(0, 5)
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
          Manage your classes, create tests, and monitor student progress.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.totalStudents}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Total Students</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-teal-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.totalTests}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Tests Created</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <BarChart3 className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {stats.totalResults}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Test Attempts</p>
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
                  {stats.averageScore}%
                </p>
                <p className="text-gray-600 dark:text-gray-400">Avg Score</p>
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
            <Link to="/teacher/create-test">
              <Button className="w-full h-20 flex flex-col">
                <PlusCircle className="h-6 w-6 mb-2" />
                Create New Test
              </Button>
            </Link>
            
            <Link to="/teacher/analytics">
              <Button variant="secondary" className="w-full h-20 flex flex-col">
                <BarChart3 className="h-6 w-6 mb-2" />
                Student Analytics
              </Button>
            </Link>
            
            <Link to="/teacher/tests">
              <Button variant="outline" className="w-full h-20 flex flex-col">
                <FileText className="h-6 w-6 mb-2" />
                Manage Tests
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Tests */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Tests</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentTests.length === 0 ? (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  No tests created yet
                </p>
                <Link to="/teacher/create-test">
                  <Button size="sm">Create Your First Test</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentTests.map((test: any) => (
                  <div key={test.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {test.title}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {test.subject} • {test.difficulty} • {formatDate(test.created_at)}
                      </p>
                    </div>
                    <span className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 px-2 py-1 rounded-full">
                      {test.content?.questions?.length || 0} questions
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Results */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Test Results</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.recentResults.length === 0 ? (
              <div className="text-center py-8">
                <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 dark:text-gray-400">
                  No test results yet
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {stats.recentResults.map((result: any) => (
                  <div key={result.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {result.profiles?.full_name}
                      </p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">
                        {result.tests?.title} • {formatDate(result.completed_at)}
                      </p>
                    </div>
                    <span
                      className={`text-xs px-2 py-1 rounded-full font-medium ${
                        result.score >= 80
                          ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                          : result.score >= 60
                          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200'
                          : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                      }`}
                    >
                      {result.score}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}