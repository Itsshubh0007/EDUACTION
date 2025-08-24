import React, { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { supabase } from '../../lib/supabase';
import { openRouter } from '../../lib/openrouter';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { PlusCircle, Wand2 } from 'lucide-react';

export function TestGenerator() {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [questionCount, setQuestionCount] = useState(5);
  const [loading, setLoading] = useState(false);
  const [generatedTest, setGeneratedTest] = useState<any>(null);
  const { user } = useAuth();

  const generateTest = async () => {
    if (!title || !subject) return;

    setLoading(true);
    try {
      const testContent = await openRouter.generateTest(subject, difficulty, questionCount);
      setGeneratedTest({ title, subject, difficulty, content: testContent });
    } catch (error) {
      console.error('Error generating test:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveTest = async () => {
    if (!generatedTest) return;

    try {
      const { error } = await supabase.from('tests').insert({
        teacher_id: user?.id,
        title: generatedTest.title,
        subject: generatedTest.subject,
        difficulty: generatedTest.difficulty,
        content: generatedTest.content,
      });

      if (error) throw error;

      // Reset form
      setTitle('');
      setSubject('');
      setDifficulty('medium');
      setQuestionCount(5);
      setGeneratedTest(null);
      
      alert('Test saved successfully!');
    } catch (error) {
      console.error('Error saving test:', error);
      alert('Error saving test. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Create New Test
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Use AI to generate customized tests for your students.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <PlusCircle className="h-5 w-5 mr-2 text-blue-600" />
            Test Configuration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              label="Test Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Algebra Basics Quiz"
            />
            
            <Input
              label="Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Mathematics, Science, History"
            />
            
            <Select
              label="Difficulty Level"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as 'easy' | 'medium' | 'hard')}
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ]}
            />
            
            <Input
              label="Number of Questions"
              type="number"
              min="1"
              max="20"
              value={questionCount}
              onChange={(e) => setQuestionCount(Number(e.target.value))}
            />
          </div>
          
          <div className="mt-6">
            <Button
              onClick={generateTest}
              loading={loading}
              disabled={!title || !subject}
              className="flex items-center"
            >
              <Wand2 className="h-4 w-4 mr-2" />
              Generate Test with AI
            </Button>
          </div>
        </CardContent>
      </Card>

      {generatedTest && (
        <Card>
          <CardHeader>
            <CardTitle>Generated Test Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">{generatedTest.title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                  Subject: {generatedTest.subject} • Difficulty: {generatedTest.difficulty}
                </p>
              </div>

              <div className="space-y-4">
                {generatedTest.content.questions?.map((question: any, index: number) => (
                  <div key={index} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h4 className="font-medium text-gray-900 dark:text-white mb-3">
                      {index + 1}. {question.question}
                    </h4>
                    <div className="grid gap-2">
                      {question.options?.map((option: string, optionIndex: number) => (
                        <div
                          key={optionIndex}
                          className={`p-2 rounded text-sm ${
                            optionIndex === question.correct_answer
                              ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                              : 'bg-gray-50 dark:bg-gray-700'
                          }`}
                        >
                          {String.fromCharCode(65 + optionIndex)}. {option}
                          {optionIndex === question.correct_answer && (
                            <span className="ml-2 font-medium">(Correct)</span>
                          )}
                        </div>
                      ))}
                    </div>
                    {question.explanation && (
                      <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/50 rounded text-sm">
                        <strong>Explanation:</strong> {question.explanation}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-3">
                <Button
                  variant="outline"
                  onClick={() => setGeneratedTest(null)}
                >
                  Discard
                </Button>
                <Button onClick={saveTest}>
                  Save Test
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}