import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

export interface Message {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export class BaseAgent {
  protected groq: Groq;
  protected model: string;
  protected systemPrompt: string;
  protected conversationHistory: Message[];
  public name: string;

  constructor(name: string, systemPrompt: string) {
    this.groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    this.model = process.env.MODEL_NAME || 'llama-3.3-70b-versatile';
    this.name = name;
    this.systemPrompt = systemPrompt;
    this.conversationHistory = [];
  }

  async think(userMessage: string): Promise<string> {
    this.conversationHistory.push({
      role: 'user',
      content: userMessage,
    });

    const messages: Message[] = [
      { role: 'system', content: this.systemPrompt },
      ...this.conversationHistory,
    ];

    const response = await this.groq.chat.completions.create({
      model: this.model,
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const reply = response.choices[0]?.message?.content || '';

    this.conversationHistory.push({
      role: 'assistant',
      content: reply,
    });

    return reply;
  }

  clearMemory(): void {
    this.conversationHistory = [];
    console.log(`🧹 ${this.name} xotirasi tozalandi`);
  }

  getHistory(): Message[] {
    return this.conversationHistory;
  }
}