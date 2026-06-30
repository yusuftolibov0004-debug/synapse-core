import dotenv from 'dotenv';
import { Kernel } from './kernel/Kernel';

dotenv.config();

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  console.log('🧠 SynapseCore ishga tushmoqda...\n');

  const kernel = new Kernel();

  console.log('\n⏳ Dashboard ulanishini kutyapmiz (5 soniya)...');
  console.log('   Brauzerda localhost:3000 ochilganini tekshiring!\n');
  await sleep(5000);

  await kernel.selfHealingCodeTask(
    'Berilgan massivdagi barcha juft sonlarni topib, ularning yig\'indisini chiqaradigan dastur yoz: [3, 7, 12, 8, 15, 22, 9]'
  );

  await sleep(2000);

  await kernel.makeDecision(
    'Yangi loyiha uchun microservices arxitekturasini ishlatish kerakmi?'
  );

  await sleep(2000);

  await kernel.run('Python da oddiy kalkulyator yoz');

  kernel.getStats();

  console.log('\n✅ Barcha vazifalar tugadi. Dashboard ulanishi ochiq qoladi (Ctrl+C bilan to\'xtating).');

  // Process ochiq qolishi uchun (WebSocket server ishlab tursin)
  await new Promise(() => {});
}

main().catch(console.error);