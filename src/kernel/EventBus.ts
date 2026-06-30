import { WebSocketServer, WebSocket } from 'ws';

export interface AgentEvent {
  type: 'agent_start' | 'agent_done' | 'agent_error' | 'task_start' | 'task_done' | 'consensus_vote';
  agentName: string;
  message: string;
  data?: any;
  timestamp: string;
}

export class EventBus {
  private wss: WebSocketServer;
  private clients: Set<WebSocket>;

  constructor(port: number = 8080) {
    this.clients = new Set();
    this.wss = new WebSocketServer({ port });

    this.wss.on('connection', (ws) => {
      console.log('🔌 Dashboard ulandi');
      this.clients.add(ws);

      ws.on('close', () => {
        this.clients.delete(ws);
        console.log('🔌 Dashboard uzildi');
      });
    });

    console.log(`📡 EventBus ${port}-portda ishga tushdi`);
  }

  emit(event: Omit<AgentEvent, 'timestamp'>): void {
    const fullEvent: AgentEvent = {
      ...event,
      timestamp: new Date().toISOString(),
    };

    const payload = JSON.stringify(fullEvent);
    for (const client of this.clients) {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
      }
    }
  }
}