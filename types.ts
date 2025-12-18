
export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface SecurityReport {
  summary: string;
  vulnerabilities: {
    severity: 'Low' | 'Medium' | 'High' | 'Critical';
    type: string;
    description: string;
    fix: string;
  }[];
  optimizationTips: string[];
  threatLevel: number; // 0-100
}

export interface NetworkPacket {
  id: string;
  timestamp: string;
  source: string;
  destination: string;
  protocol: 'TCP' | 'UDP' | 'ICMP' | 'HTTP';
  size: number;
  status: 'Normal' | 'Suspicious' | 'Blocked';
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
}
