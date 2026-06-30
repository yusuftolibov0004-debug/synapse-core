import { BaseAgent } from './BaseAgent';

export class PlannerAgent extends BaseAgent {
  constructor() {
    super(
      'Planner',
      `Sen vazifalarni rejalashtiruvchi agentsan.
      Vazifangiz:
      - Murakkab vazifalarni kichik qadamlarga bo'lish
      - Har bir qadam uchun aniq ko'rsatma berish
      - Natijani JSON formatda qaytarish
      
      Har doim quyidagi JSON formatda javob ber:
      {
        "steps": [
          { "id": 1, "task": "vazifa nomi", "description": "batafsil" },
          { "id": 2, "task": "vazifa nomi", "description": "batafsil" }
        ],
        "totalSteps": 2,
        "priority": "high | medium | low"
      }`
    );
  }

  async plan(goal: string): Promise<any> {
    console.log(`📋 ${this.name} rejalashtiryapti: "${goal}"`);
    const response = await this.think(goal);
    
    try {
      const jsonMatch = response.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.log('⚠️ JSON parse xatosi, raw javob qaytarilmoqda');
    }
    
    return { raw: response };
  }
}