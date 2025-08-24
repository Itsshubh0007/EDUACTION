import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { openRouter } from '../../lib/openrouter';
import { Button } from '../ui/Button';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Clock, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { formatDate } from '../../lib/utils';

interface Test {
  id: string;
  title: string;
  subject: string;
  difficulty: string;
  content: {
    questions: Array<{
      question: string;
      options: string[];
      correct_answer: number;
      explanation: string;
    }>;
  };
  created_at: string;
}

export function TestInterface() {
  const [tests, setTests] = useState<Test[]>([]);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    loadTests();
  }, []);

  const loadTests = async () => {
    try {
      const { data, error } = await supabase
        .from('tests')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTests(data || []);
    } catch (error) {
      console.error('Error loading tests:', error);
    }
  };

  const startTest = (test: Test) => {
    setSelectedTest(test);
    setAnswers(new Array(test.content.questions.length).fill(-1));
    setSubmitted(false);
    setResults(null);
  };

  const handleAnswerChange = (questionIndex: number, answerIndex: number) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const submitTest = async () => {
    if (!selectedTest || answers.includes(-1)) return;

    setLoading(true);
    try {
      // Grade the test
      const gradeResult = await openRouter.gradeAnswers(
        selectedTest.content.questions,
        answers
      );

      // Save results to database
      const { error } = await supabase.from('results').insert({
        student_id: user?.id,
        test_id: selectedTest.id,
        answers: answers,
        score: gradeResult.score,
      });

      if (error) throw error;

      setResults(gradeResult);
      setSubmitted(true);
    } catch (error) {
      console.error('Error submitting test:', error);
    } finally {
      setLoading(false);
    }
  };

  if (selectedTest && !submitted) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <FileText className="h-5 w-5 mr-2 text-blue-600" />
                {selectedTest.title}
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <Clock className="h-4 w-4" />
                <span>{selectedTest.subject} • {selectedTest.difficulty}</span>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {selectedTest.content.questions.map((question, questionIndex) => (
                <div key={questionIndex} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                    {questionIndex + 1}. {question.question}
                  </h3>
                  <div className="space-y-2">
                    {question.options.map((option, optionIndex) => (
                      <label
                        key={optionIndex}
                        className="flex items-center p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name={`question-${questionIndex}`}
                          value={optionIndex}
                          checked={answers[questionIndex] === optionIndex}
                          onChange={() => handleAnswerChange(questionIndex, optionIndex)}
                          className="mr-3"
                        />
                        <span className="text-gray-700 dark:text-gray-300">
                          {String.fromCharCode(65 + optionIndex)}. {option}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={() => setSelectedTest(null)}
                >
                  Back to Tests
                </Button>
                <Button
                  onClick={submitTest}
                  disabled={answers.includes(-1) || loading}
                  loading={loading}
                >
                  Submit Test
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (selectedTest && submitted && results) {
    return (
      <div className="max-w-4xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
              Test Results
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6">
              <div className="text-center p-6 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-3xl font-bold text-blue-600 mb-2">
                  {results.score}%
                </div>
                <div className="text-gray-600 dark:text-gray-400">
                  Your Score on {selectedTest.title}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {results.feedback.map((item: any, index: number) => (
                <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-2">
                    Question {index + 1}: {item.question}
                  </h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Your Answer:</p>
                      <p className={`font-medium ${item.isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                        {item.studentAnswer}
                        {item.isCorrect ? (
                          <CheckCircle className="inline h-4 w-4 ml-1" />
                        ) : (
                          <AlertCircle className="inline h-4 w-4 ml-1" />
                        )}
                      </p>
                    </div>
                    {!item.isCorrect && (
                      <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Correct Answer:</p>
                        <p className="font-medium text-green-600">{item.correctAnswer}</p>
                      </div>
                    )}
                  </div>
                  <div className="mt-2">
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Explanation:</p>
                    <p className="text-sm">{item.explanation}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 text-center">
              <Button onClick={() => setSelectedTest(null)}>
                Back to Tests
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Available Tests
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Take tests to assess your knowledge and track your progress.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {tests.map((test) => (
          <Card key={test.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="text-lg">{test.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Subject:</strong> {test.subject}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Difficulty:</strong> {test.difficulty}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Questions:</strong> {test.content.questions?.length || 0}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  <strong>Created:</strong> {formatDate(test.created_at)}
                </p>
              </div>
              <Button
                onClick={() => startTest(test)}
                className="w-full"
              >
                Start Test
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {tests.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              No Tests Available
            </h3>
            <p className="text-gray-600 dark:text-gray-400">
              Check back later for new tests from your teachers.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}