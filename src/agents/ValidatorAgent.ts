import { BaseAgent } from './BaseAgent';

export class ValidatorAgent extends BaseAgent {
  constructor() {
    super(
      'Validator',
      `Sen natijalarni tekshiruvchi agentsan.
      Vazifangiz:
      - Bajarilgan ishni sifat jihatdan baholash
      - Xato va kamchiliklarni topish
      - Yakuniy baho berish
      
      Har doim quyidagi JSON formatda javob ber:
      {
        "approved": true,
        "score": 85,
        "feedback": "baholash izohi",
        "improvements": ["taklif 1", "taklif 2"]
      }`
    );
  }

  async validate(task: string, result: string): Promise<any> {
    console.log(`✅ ${this.name} tekshirayapti...`);
    const prompt = `Vazifa: ${task}\n\nNatija: ${result}\n\nBu natijani baholang.`;
    const response = await this.think(prompt);
    
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.log('⚠️ JSON parse xatosi');
    }
    
    return { approved: true, feedback: response };
  }
}