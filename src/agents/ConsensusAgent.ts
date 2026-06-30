import { BaseAgent } from './BaseAgent';

export class ConsensusAgent extends BaseAgent {
  constructor(name: string, perspective: string) {
    super(
      name,
      `Sen mustaqil fikr bildiruvchi agentsan. Sening nuqtai nazaring: ${perspective}
      
      Berilgan savolga shu nuqtai nazardan javob ber.
      Javobni quyidagi JSON formatda ber:
      {
        "vote": "ha | yo'q | qisman",
        "reasoning": "qisqa asoslash"
      }`
    );
  }

  async castVote(question: string): Promise<any> {
    const response = await this.think(question);
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) return JSON.parse(jsonMatch[0]);
    } catch (e) {
      // fallback
    }
    return { vote: 'noma\'lum', reasoning: response };
  }
}