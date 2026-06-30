import * as fs from 'fs';
import * as path from 'path';

interface TelemetryEvent {
  agentName: string;
  action: string;
  durationMs: number;
  success: boolean;
  timestamp: string;
}

export class Telemetry {
  private events: TelemetryEvent[];
  private logFile: string;

  constructor() {
    this.events = [];
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    this.logFile = path.join(dataDir, 'telemetry.json');
  }

  async track<T>(agentName: string, action: string, fn: () => Promise<T>): Promise<T> {
    const start = Date.now();
    let success = true;
    try {
      const result = await fn();
      return result;
    } catch (err) {
      success = false;
      throw err;
    } finally {
      const durationMs = Date.now() - start;
      this.events.push({
        agentName,
        action,
        durationMs,
        success,
        timestamp: new Date().toISOString(),
      });
      console.log(`📡 [${agentName}] ${action} — ${durationMs}ms — ${success ? '✅' : '❌'}`);
      this.save();
    }
  }

  private save(): void {
    fs.writeFileSync(this.logFile, JSON.stringify(this.events, null, 2));
  }

  report(): void {
    console.log('\n📊 Telemetry hisoboti:');
    console.log('─'.repeat(50));

    const byAgent: Record<string, { count: number; totalMs: number; failures: number }> = {};

    for (const e of this.events) {
      if (!byAgent[e.agentName]) {
        byAgent[e.agentName] = { count: 0, totalMs: 0, failures: 0 };
      }
      byAgent[e.agentName].count++;
      byAgent[e.agentName].totalMs += e.durationMs;
      if (!e.success) byAgent[e.agentName].failures++;
    }

    for (const [agent, stats] of Object.entries(byAgent)) {
      const avgMs = Math.round(stats.totalMs / stats.count);
      console.log(`   ${agent}: ${stats.count} ta chaqiruv, o'rtacha ${avgMs}ms, ${stats.failures} ta xato`);
    }

    const totalMs = this.events.reduce((sum, e) => sum + e.durationMs, 0);
    console.log(`\n   Jami vaqt: ${(totalMs / 1000).toFixed(1)}s`);
    console.log('─'.repeat(50));
  }
}