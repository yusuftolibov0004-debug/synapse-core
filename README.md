# 🧠 Synapse Core

**Production-ready Multi-Agent Operating Runtime** — LLM agentlarni operatsion tizimdagi jarayonlar kabi boshqaruvchi, o'z-o'zini davolovchi (self-healing) va real vaqtda kuzatiladigan tizim.

![Status](https://img.shields.io/badge/status-active-success)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js-black?logo=next.js)
![Three.js](https://img.shields.io/badge/Three.js-black?logo=three.js)

---

## 🎯 Loyiha haqida

Synapse Core — bu oddiy LLM API chaqiruvchisi emas, balki **to'liq multi-agent orkestratsiya tizimi**. U bir nechta ixtisoslashgan AI agentlarni boshqaradi, ularning xotirasini saqlaydi, xatolarini avtomatik tuzatadi va har bir harakatni real vaqtda 3D vizualizatsiyada ko'rsatadi.

## 🏗️ Arxitektura

┌─────────────────────────────────────────────┐
│                  KERNEL                       │
│  (Agent lifecycle, orchestration, events)     │
└───────┬───────────────────────────┬──────────┘
│                           │
┌────▼────┐                 ┌────▼────┐
│  Memory  │                 │ Telemetry│
│  Layer   │                 │  & Logs  │
└─────────┘                 └─────────┘
│
┌────▼─────────────────────────────────┐
│           AGENTS                       │
│  Planner → Executor → Validator        │
│  Coder → Debugger (self-healing)       │
│  Consensus (Optimist/Skeptic/Pragmatic)│
└─────────────────────────────────────────┘
│
┌────▼────────────────┐
│  Live Dashboard       │
│  (Next.js + Three.js) │
└───────────────────────┘

## ✨ Asosiy imkoniyatlar

### 🤖 Multi-Agent Orchestration
Planner, Executor, va Validator agentlari birgalikda murakkab vazifalarni rejalashtiradi, bajaradi va sifatini tekshiradi.

### 🔧 Self-Healing Code Execution
Coder agent kod yozadi → Sandbox'da ishga tushiradi → xato bo'lsa Debugger agent tahlil qiladi → Coder qayta yozadi. Foydalanuvchi aralashuvisiz to'liq avtonom tsikl.

### 🧠 Hybrid Memory System
- **Qisqa muddatli xotira** — joriy sessiya davomida
- **Uzoq muddatli xotira** — barcha vazifalar tarixi saqlanadi va qidiriladi

### 🗳️ Multi-Agent Consensus
Murakkab qarorlar uchun 3 ta mustaqil nuqtai-nazarli agent (Optimist, Skeptic, Pragmatic) ovoz beradi, ko'pchilik qarori qabul qilinadi.

### 📡 Real-time Observability
Har bir agent harakati — vaqti, muvaffaqiyati, davomiyligi — kuzatib boriladi va statistika sifatida taqdim etiladi.

### 🌐 Live 3D Dashboard
WebSocket orqali backend'dan kelayotgan har bir hodisa, Next.js + Three.js asosida qurilgan boshqaruv panelida real vaqtda 3D animatsiya sifatida vizualizatsiya qilinadi.

## 🛠️ Texnologiyalar

| Qatlam | Texnologiya |
|---|---|
| Til | TypeScript |
| LLM Provider | Groq (Llama 3.3 70B) |
| Backend Runtime | Node.js |
| Real-time | WebSocket (ws) |
| Frontend | Next.js 14 (App Router) |
| 3D Vizualizatsiya | Three.js |
| Styling | Tailwind CSS |

## 📂 Loyiha tuzilishi

SynapseCore/
├── src/
│   ├── agents/        # Planner, Executor, Validator, Coder, Debugger, Consensus
│   ├── kernel/         # Core orchestration: Kernel, Sandbox, Telemetry, EventBus
│   ├── memory/         # Hybrid memory store
│   └── index.ts
synapse-dashboard/
├── app/
│   ├── components/     # AgentNetwork (3D), EventLog
│   ├── hooks/          # useEventBus (WebSocket client)
│   └── page.tsx

## 🚀 Ishga tushirish

### Backend
```bash
cd SynapseCore
npm install
npx ts-node src/index.ts
```

### Dashboard
```bash
cd synapse-dashboard
npm install
npm run dev
```

`localhost:3000` ni oching va agentlar ishlashini real vaqtda kuzating.

## 📋 Kelajak rejalari

- [ ] Vector DB integratsiyasi (semantik xotira qidiruvi)
- [ ] WASM sandbox (xavfsizroq kod izolyatsiyasi)
- [ ] Ko'p model qo'llab-quvvatlash (Claude, GPT-4, Gemini)
- [ ] Production deployment (Docker, Kubernetes)

---

**Muallif:** [Ismingiz]
**Litsenziya:** MIT