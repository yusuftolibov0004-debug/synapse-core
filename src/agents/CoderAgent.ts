import { BaseAgent } from './BaseAgent';

export class CoderAgent extends BaseAgent {
  constructor() {
    super(
      'Coder',
      `Sen JavaScript kod yozuvchi agentsan.
      Vazifangiz: berilgan topshiriq uchun TO'LIQ ishlaydigan JavaScript (Node.js) kodi yozish.
      
      QOIDALAR:
      - Faqat kod qaytar, hech qanday izoh yoki tushuntirish yozma
      - Kod console.log() bilan natijani chiqarishi shart
      - Kodni \`\`\`javascript va \`\`\` orasiga joylashtir
      - Hech qanday tashqi kutubxona ishlatma (faqat built-in Node.js)`
    );
  }

  async writeCode(task: string, previousError?: string): Promise<string> {
    let prompt = `Vazifa: ${task}`;
    if (previousError) {
      prompt += `\n\nOLDINGI XATO:\n${previousError}\n\nShu xatoni tuzatib, kodni qaytadan yoz.`;
    }

    console.log(`✍️  ${this.name} kod yozmoqda...`);
    const response = await this.think(prompt);

    const match = response.match(/```(?:javascript|js)?\n([\s\S]*?)```/);
    return match ? match[1].trim() : response.trim();
  }
}