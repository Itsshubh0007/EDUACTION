const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;
const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export class OpenRouterAPI {
  private async makeRequest(messages: ChatMessage[], model = 'openai/gpt-3.5-turbo') {
    try {
      const response = await fetch(OPENROUTER_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': window.location.origin,
          'X-Title': 'EduAI Platform',
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.7,
          max_tokens: 1000,
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenRouter API error: ${response.status}`);
      }

      const data = await response.json();
      return data.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
    } catch (error) {
      console.error('OpenRouter API error:', error);
      return 'Sorry, I am currently unavailable. Please try again later.';
    }
  }

  async generateTutorResponse(userMessage: string, studentHistory: any[] = []) {
    const systemPrompt = {
      role: 'system' as const,
      content: `You are an AI tutor for the EduAI platform. You provide personalized, helpful, and encouraging educational support. 
      Adapt your responses based on the student's learning history and provide clear explanations. 
      Keep responses concise but comprehensive. Always be patient and supportive.`
    };

    const messages: ChatMessage[] = [
      systemPrompt,
      ...studentHistory.slice(-5).map(msg => ({
        role: msg.sender === 'student' ? 'user' as const : 'assistant' as const,
        content: msg.message
      })),
      { role: 'user', content: userMessage }
    ];

    return await this.makeRequest(messages);
  }

  async generateTest(subject: string, difficulty: string, questionCount: number = 5) {
    const systemPrompt = {
      role: 'system' as const,
      content: `Generate a ${difficulty} level test for ${subject} with ${questionCount} multiple choice questions. 
      Return the response as a JSON object with this structure:
      {
        "questions": [
          {
            "question": "Question text",
            "options": ["A", "B", "C", "D"],
            "correct_answer": 0,
            "explanation": "Why this answer is correct"
          }
        ]
      }`
    };

    const userMessage = {
      role: 'user' as const,
      content: `Create a ${difficulty} ${subject} test with ${questionCount} questions.`
    };

    const response = await this.makeRequest([systemPrompt, userMessage]);
    
    try {
      return JSON.parse(response);
    } catch {
      // Fallback if JSON parsing fails
      return {
        questions: [
          {
            question: `Sample ${subject} question (${difficulty} level)`,
            options: ['Option A', 'Option B', 'Option C', 'Option D'],
            correct_answer: 0,
            explanation: 'This is a sample question. Please check your OpenRouter API configuration.'
          }
        ]
      };
    }
  }

  async gradeAnswers(questions: any[], studentAnswers: number[]) {
    let correctAnswers = 0;
    const feedback = questions.map((question, index) => {
      const isCorrect = studentAnswers[index] === question.correct_answer;
      if (isCorrect) correctAnswers++;
      
      return {
        question: question.question,
        studentAnswer: question.options[studentAnswers[index]],
        correctAnswer: question.options[question.correct_answer],
        isCorrect,
        explanation: question.explanation
      };
    });

    const score = Math.round((correctAnswers / questions.length) * 100);
    
    return { score, feedback };
  }

  async predictStudentRisk(studentData: any) {
    const systemPrompt = {
      role: 'system' as const,
      content: `You are an educational analyst. Analyze student performance data and predict if they are at risk of falling behind. 
      Consider test scores, chat activity, and learning patterns. 
      Return a JSON response with: {"risk_level": "low|medium|high", "recommendations": ["rec1", "rec2"], "reasoning": "explanation"}`
    };

    const userMessage = {
      role: 'user' as const,
      content: `Analyze this student data: ${JSON.stringify(studentData)}`
    };

    const response = await this.makeRequest([systemPrompt, userMessage]);
    
    try {
      return JSON.parse(response);
    } catch {
      return {
        risk_level: 'low',
        recommendations: ['Monitor progress regularly', 'Provide additional practice materials'],
        reasoning: 'Analysis unavailable - please check API configuration.'
      };
    }
  }
}

export const openRouter = new OpenRouterAPI();