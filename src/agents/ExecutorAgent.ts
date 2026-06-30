import { BaseAgent } from './BaseAgent';

export class ExecutorAgent extends BaseAgent {
  constructor() {
    super(
      'Executor',
      `Sen vazifalarni bajaruvchi agentsan.
      Vazifangiz:
      - Berilgan vazifani to'liq bajarish
      - Natijani aniq va tushunarli qilib yozish
      - Xato bo'lsa, sababi va yechimini aytish
      
      Har doim quyidagi JSON formatda javob ber:
      {
        "status": "success | failed",
        "result": "bajarilgan ish natijasi",
        "notes": "qo'shimcha izohlar"
      }`
    );
  }

  async execute(task: string): Promise<any> {
    console.log(`⚡ ${this.name} bajarayapti: "${task}"`);
    const response = await this.think(task);
    
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.log('⚠️ JSON parse xatosi, raw javob qaytarilmoqda');
    }
    
    return { status: 'success', result: response };
  }
}