import { PlannerAgent } from '../agents/PlannerAgent';
import { ExecutorAgent } from '../agents/ExecutorAgent';
import { ValidatorAgent } from '../agents/ValidatorAgent';
import { CoderAgent } from '../agents/CoderAgent';
import { DebuggerAgent } from '../agents/DebuggerAgent';
import { MemoryStore } from '../memory/MemoryStore';
import { Sandbox } from './Sandbox';
import { Telemetry } from './Telemetry';
import { Consensus } from './Consensus';
import { EventBus } from './EventBus';

interface TaskResult {
  goal: string;
  plan: any;
  results: any[];
  validations: any[];
  status: 'success' | 'failed';
  timestamp: string;
}

export class Kernel {
  private planner: PlannerAgent;
  private executor: ExecutorAgent;
  private validator: ValidatorAgent;
  private coder: CoderAgent;
  private debuggerAgent: DebuggerAgent;
  private memory: MemoryStore;
  private sandbox: Sandbox;
  private telemetry: Telemetry;
  private consensus: Consensus;
  private events: EventBus;
  private taskLog: TaskResult[];

  constructor() {
    this.planner = new PlannerAgent();
    this.executor = new ExecutorAgent();
    this.validator = new ValidatorAgent();
    this.coder = new CoderAgent();
    this.debuggerAgent = new DebuggerAgent();
    this.memory = new MemoryStore();
    this.sandbox = new Sandbox();
    this.telemetry = new Telemetry();
    this.consensus = new Consensus(this);
    this.events = new EventBus(8080);
    this.taskLog = [];
    console.log('⚙️  SynapseCore Kernel ishga tushdi');
  }

  emitEvent(type: any, agentName: string, message: string, data?: any) {
    this.events.emit({ type, agentName, message, data });
  }

  async run(goal: string): Promise<TaskResult> {
    console.log('\n' + '═'.repeat(50));
    console.log(`🎯 Yangi vazifa: ${goal}`);
    console.log('═'.repeat(50));

    this.events.emit({ type: 'task_start', agentName: 'Kernel', message: goal });

    const similarTasks = this.memory.searchHistory(goal);
    if (similarTasks.length > 0) {
      console.log(`\n💡 Xotirada ${similarTasks.length} ta o'xshash vazifa topildi`);
    }

    const taskResult: TaskResult = {
      goal,
      plan: null,
      results: [],
      validations: [],
      status: 'success',
      timestamp: new Date().toISOString(),
    };

    this.events.emit({ type: 'agent_start', agentName: 'Planner', message: 'Reja tuzilmoqda' });
    taskResult.plan = await this.telemetry.track('Planner', 'plan', () => this.planner.plan(goal));
    this.events.emit({ type: 'agent_done', agentName: 'Planner', message: 'Reja tayyor', data: taskResult.plan });

    const steps = taskResult.plan.steps || [{ task: goal }];
    console.log(`\n📋 Jami ${steps.length} ta qadam topildi\n`);

    for (const step of steps) {
      console.log('─'.repeat(40));
      const taskName = step.task || step;

      this.events.emit({ type: 'agent_start', agentName: 'Executor', message: taskName });
      const result = await this.telemetry.track('Executor', 'execute', () => this.executor.execute(taskName));
      taskResult.results.push(result);
      this.events.emit({ type: 'agent_done', agentName: 'Executor', message: 'Bajarildi', data: result });

      this.memory.setShortTerm(`task_${Date.now()}`, 'Executor', JSON.stringify(result));

      this.events.emit({ type: 'agent_start', agentName: 'Validator', message: 'Tekshirilmoqda' });
      const validation = await this.telemetry.track('Validator', 'validate', () =>
        this.validator.validate(taskName, result.result || JSON.stringify(result))
      );
      taskResult.validations.push(validation);
      this.events.emit({ type: 'agent_done', agentName: 'Validator', message: `Ball: ${validation.score}`, data: validation });

      if (!validation.approved) {
        console.log(`❌ Qadam rad etildi: ${validation.feedback}`);
        taskResult.status = 'failed';
        this.events.emit({ type: 'agent_error', agentName: 'Validator', message: validation.feedback });
        break;
      }

      console.log(`✅ Qadam tasdiqlandi — ball: ${validation.score}/100`);
    }

    this.memory.saveToHistory({
      agentName: 'Kernel',
      content: `Vazifa: ${goal} | Status: ${taskResult.status}`,
    });

    this.taskLog.push(taskResult);
    this.events.emit({ type: 'task_done', agentName: 'Kernel', message: taskResult.status });

    console.log('\n' + '═'.repeat(50));
    console.log(`🏁 Vazifa yakunlandi — status: ${taskResult.status}`);
    console.log('═'.repeat(50) + '\n');

    return taskResult;
  }

  async selfHealingCodeTask(task: string, maxAttempts: number = 3): Promise<any> {
    console.log('\n' + '🔧'.repeat(20));
    console.log(`🛠️  Self-Healing rejimi: ${task}`);
    console.log('🔧'.repeat(20));

    this.events.emit({ type: 'task_start', agentName: 'Kernel', message: `Self-healing: ${task}` });

    let attempt = 1;
    let lastError = '';
    let code = '';

    while (attempt <= maxAttempts) {
      console.log(`\n— Urinish ${attempt}/${maxAttempts} —`);

      this.events.emit({ type: 'agent_start', agentName: 'Coder', message: `Urinish ${attempt}` });
      code = await this.telemetry.track('Coder', 'writeCode', () =>
        this.coder.writeCode(task, lastError || undefined)
      );
      this.events.emit({ type: 'agent_done', agentName: 'Coder', message: 'Kod yozildi', data: { code } });

      console.log(`\n📄 Yozilgan kod:\n${code}\n`);

      const result = this.sandbox.run(code);

      if (result.success) {
        console.log(`✅ Kod muvaffaqiyatli ishladi!`);
        console.log(`📤 Natija: ${result.output}`);

        this.events.emit({
          type: 'task_done',
          agentName: 'Sandbox',
          message: 'Muvaffaqiyatli',
          data: { output: result.output, attempts: attempt },
        });

        this.memory.saveToHistory({
          agentName: 'Coder',
          content: `Vazifa: ${task} | Muvaffaqiyatli (${attempt}-urinishda) | Natija: ${result.output}`,
        });

        return { success: true, code, output: result.output, attempts: attempt };
      }

      console.log(`❌ Xato:\n${result.error}`);
      this.events.emit({ type: 'agent_error', agentName: 'Sandbox', message: result.error });

      this.events.emit({ type: 'agent_start', agentName: 'Debugger', message: 'Tahlil qilinmoqda' });
      const diagnosis = await this.telemetry.track('Debugger', 'diagnose', () =>
        this.debuggerAgent.diagnose(code, result.error)
      );
      this.events.emit({ type: 'agent_done', agentName: 'Debugger', message: diagnosis });

      console.log(`🩺 Diagnoz: ${diagnosis}`);

      lastError = `${result.error}\n\nTashxis: ${diagnosis}`;
      attempt++;
    }

    console.log(`\n💀 ${maxAttempts} urinishdan keyin ham muvaffaqiyatsiz`);
    return { success: false, code, error: lastError, attempts: maxAttempts };
  }

  async makeDecision(question: string) {
    return await this.consensus.decide(question);
  }

  getLog(): TaskResult[] {
    return this.taskLog;
  }

  getStats(): void {
    const total = this.taskLog.length;
    const success = this.taskLog.filter(t => t.status === 'success').length;
    console.log(`\n📊 Statistika:`);
    console.log(`   Jami vazifalar: ${total}`);
    console.log(`   Muvaffaqiyatli: ${success}`);
    console.log(`   Muvaffaqiyatsiz: ${total - success}`);
    this.memory.getStats();
    this.telemetry.report();
  }
}