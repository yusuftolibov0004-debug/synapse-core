import { BaseAgent } from './BaseAgent';

export class DebuggerAgent extends BaseAgent {
  constructor() {
    super(
      'Debugger',
      `Sen kod xatolarini tahlil qiluvchi agentsan.
      Vazifangiz: berilgan xato xabarini tahlil qilib, sababini va qanday tuzatish kerakligini aniq tushuntirish.
      Javobni qisqa va aniq yoz, 2-3 jumla.`
    );
  }

  async diagnose(code: string, error: string): Promise<string> {
    console.log(`🔍 ${this.name} xatoni tahlil qilmoqda...`);
    const prompt = `Kod:\n${code}\n\nXato:\n${error}\n\nXato sababini tushuntir.`;
    return await this.think(prompt);
  }
}