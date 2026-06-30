import * as fs from 'fs';
import * as path from 'path';

interface MemoryEntry {
  id: string;
  agentName: string;
  content: string;
  timestamp: string;
  type: 'short_term' | 'long_term';
}

export class MemoryStore {
  private shortTermMemory: Map<string, MemoryEntry>;
  private dataDir: string;
  private historyFile: string;

  constructor() {
    this.shortTermMemory = new Map();
    this.dataDir = path.join(process.cwd(), 'data');
    this.historyFile = path.join(this.dataDir, 'history.json');

    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }
    if (!fs.existsSync(this.historyFile)) {
      fs.writeFileSync(this.historyFile, JSON.stringify([], null, 2));
    }

    console.log('🧠 MemoryStore ishga tushdi (lokal rejim)');
  }

  // L1 — Qisqa muddatli xotira (Redis o'rniga RAM)
  setShortTerm(key: string, agentName: string, content: string): void {
    this.shortTermMemory.set(key, {
      id: key,
      agentName,
      content,
      timestamp: new Date().toISOString(),
      type: 'short_term',
    });
  }

  getShortTerm(key: string): MemoryEntry | undefined {
    return this.shortTermMemory.get(key);
  }

  clearShortTerm(): void {
    this.shortTermMemory.clear();
    console.log('🧹 Qisqa muddatli xotira tozalandi');
  }

  // L3 — Uzoq muddatli xotira (PostgreSQL o'rniga JSON fayl)
  saveToHistory(entry: Omit<MemoryEntry, 'id' | 'timestamp' | 'type'>): void {
    const history = this.loadHistory();
    history.push({
      id: `entry_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      ...entry,
      timestamp: new Date().toISOString(),
      type: 'long_term',
    });
    fs.writeFileSync(this.historyFile, JSON.stringify(history, null, 2));
  }

  loadHistory(): MemoryEntry[] {
    const raw = fs.readFileSync(this.historyFile, 'utf-8');
    return JSON.parse(raw);
  }

  searchHistory(query: string): MemoryEntry[] {
    const history = this.loadHistory();
    const queryWords = query.toLowerCase().split(' ');

    return history
      .map(entry => {
        const contentLower = entry.content.toLowerCase();
        const score = queryWords.filter(w => contentLower.includes(w)).length;
        return { entry, score };
      })
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map(({ entry }) => entry);
  }

  getStats(): void {
    const history = this.loadHistory();
    console.log(`\n📊 Xotira statistikasi:`);
    console.log(`   Qisqa muddatli (RAM): ${this.shortTermMemory.size} ta yozuv`);
    console.log(`   Uzoq muddatli (fayl): ${history.length} ta yozuv`);
  }
}