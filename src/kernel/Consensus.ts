import { ConsensusAgent } from '../agents/ConsensusAgent';

interface ConsensusResult {
  question: string;
  votes: any[];
  finalDecision: string;
  agreement: number;
}

export class Consensus {
  private agents: ConsensusAgent[];
  private kernel: any;

  constructor(kernel: any) {
    this.kernel = kernel;
    this.agents = [
      new ConsensusAgent('Optimist', 'imkoniyatlar va foydalarga e\'tibor qaratuvchi'),
      new ConsensusAgent('Skeptik', 'xavf va kamchiliklarga e\'tibor qaratuvchi'),
      new ConsensusAgent('Pragmatik', 'amaliy va real natijaga e\'tibor qaratuvchi'),
    ];
  }

  async decide(question: string): Promise<ConsensusResult> {
    console.log('\n🗳️  Consensus protokoli boshlandi...');
    console.log(`   Savol: ${question}\n`);

    this.kernel.emitEvent('task_start', 'Consensus', question);

    const votes = await Promise.all(
      this.agents.map(async (agent) => {
        this.kernel.emitEvent('agent_start', agent.name, 'Ovoz berilmoqda');
        const vote = await agent.castVote(question);
        this.kernel.emitEvent('consensus_vote', agent.name, vote.vote, vote);
        console.log(`   ${agent.name}: ${vote.vote} — ${vote.reasoning}`);
        return { agent: agent.name, ...vote };
      })
    );

    const voteCounts: Record<string, number> = {};
    for (const v of votes) {
      voteCounts[v.vote] = (voteCounts[v.vote] || 0) + 1;
    }

    const finalDecision = Object.entries(voteCounts).sort((a, b) => b[1] - a[1])[0][0];
    const agreement = Math.round((voteCounts[finalDecision] / votes.length) * 100);

    console.log(`\n🏆 Yakuniy qaror: "${finalDecision}" (${agreement}% kelishuv)\n`);

    this.kernel.emitEvent('task_done', 'Consensus', `${finalDecision} (${agreement}%)`);

    return { question, votes, finalDecision, agreement };
  }
}