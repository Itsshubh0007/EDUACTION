import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { openRouter } from '../../lib/openrouter';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Users, AlertTriangle, TrendingDown, Brain } from 'lucide-react';

interface Student {
  id: string;
  full_name: string;
  progress_data: any;
  results: any[];
  chats: any[];
  riskAnalysis?: any;
}

export function StudentAnalytics() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState<string | null>(null);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      // Get all students
      const { data: studentsData, error: studentsError } = await supabase
        .from('profiles')
        .select('*')
        .eq('role', 'student');

      if (studentsError) throw studentsError;

      // Get results and chats for each student
      const studentsWithData = await Promise.all(
        studentsData.map(async (student) => {
          const [resultsResponse, chatsResponse] = await Promise.all([
            supabase
              .from('results')
              .select('*')
              .eq('student_id', student.id)
              .order('completed_at', { ascending: false }),
            supabase
              .from('chats')
              .select('*')
              .eq('user_id', student.id)
              .order('timestamp', { ascending: false })
              .limit(10)
          ]);

          return {
            ...student,
            results: resultsResponse.data || [],
            chats: chatsResponse.data || [],
          };
        })
      );

      setStudents(studentsWithData);
    } catch (error) {
      console.error('Error loading students:', error);
    } finally {
      setLoading(false);
    }
  };

  const analyzeStudent = async (student: Student) => {
    setAnalyzing(student.id);
    try {
      const studentData = {
        name: student.full_name,
        recentScores: student.results.slice(0, 5).map(r => r.score),
        averageScore: student.results.length > 0 
          ? student.results.reduce((sum, r) => sum + r.score, 0) / student.results.length
          : 0,
        testsTaken: student.results.length,
        chatActivity: student.chats.length,
        lastActivity: student.chats[0]?.timestamp || student.results[0]?.completed_at,
      };

      const analysis = await openRouter.predictStudentRisk(studentData);
      
      setStudents(prev => 
        prev.map(s => 
          s.id === student.id 
            ? { ...s, riskAnalysis: analysis }
            : s
        )
      );
    } catch (error) {
      console.error('Error analyzing student:', error);
    } finally {
      setAnalyzing(null);
    }
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'high': return 'text-red-600 bg-red-50 dark:bg-red-900/20';
      case 'medium': return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-900/20';
      case 'low': return 'text-green-600 bg-green-50 dark:bg-green-900/20';
      default: return 'text-gray-600 bg-gray-50 dark:bg-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-2"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading student data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Student Analytics
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Monitor student progress and identify those who need additional support.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {students.length}
                </p>
                <p className="text-gray-600 dark:text-gray-400">Total Students</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <AlertTriangle className="h-8 w-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {students.filter(s => s.riskAnalysis?.risk_level === 'high').length}
                </p>
                <p className="text-gray-600 dark:text-gray-400">High Risk</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <TrendingDown className="h-8 w-8 text-red-600" />
              <div className="ml-4">
                <p className="text-2xl font-semibold text-gray-900 dark:text-white">
                  {students.filter(s => s.results.length === 0).length}
                </p>
                <p className="text-gray-600 dark:text-gray-400">No Tests Taken</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Student List */}
      <div className="space-y-4">
        {students.map((student) => (
          <Card key={student.id}>
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    {student.full_name}
                  </h3>
                  
                  <div className="grid gap-4 md:grid-cols-3 mb-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Tests Taken</p>
                      <p className="font-medium">{student.results.length}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Average Score</p>
                      <p className="font-medium">
                        {student.results.length > 0 
                          ? Math.round(student.results.reduce((sum, r) => sum + r.score, 0) / student.results.length)
                          : 'N/A'}%
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Chat Messages</p>
                      <p className="font-medium">{student.chats.length}</p>
                    </div>
                  </div>

                  {student.riskAnalysis && (
                    <div className="mb-4">
                      <div className="flex items-center space-x-2 mb-2">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(student.riskAnalysis.risk_level)}`}
                        >
                          {student.riskAnalysis.risk_level.toUpperCase()} RISK
                        </span>
                      </div>
                      
                      <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded-lg">
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          <strong>Analysis:</strong> {student.riskAnalysis.reasoning}
                        </p>
                        <div>
                          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Recommendations:
                          </p>
                          <ul className="text-sm text-gray-600 dark:text-gray-400 list-disc list-inside">
                            {student.riskAnalysis.recommendations?.map((rec: string, index: number) => (
                              <li key={index}>{rec}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="ml-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => analyzeStudent(student)}
                    loading={analyzing === student.id}
                    disabled={analyzing !== null}
                  >
                    <Brain className="h-4 w-4 mr-1" />
                    {student.riskAnalysis ? 'Re-analyze' : 'Analyze Risk'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {students.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Students Found
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Students will appear here once they register on the platform.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}