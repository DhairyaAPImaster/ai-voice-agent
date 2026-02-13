
export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface BusinessData {
  companyName: string;
  services: string;
  operatingHours: string;
  contactInfo: string;
  customData: string;
  documents: { name: string; content: string }[];
}

export enum ConnectionStatus {
  IDLE = 'IDLE',
  CONNECTING = 'CONNECTING',
  CONNECTED = 'CONNECTED',
  ERROR = 'ERROR'
}

export type View = 'home' | 'auth' | 'dashboard' | 'database';
export type Theme = 'light' | 'dark' | 'system';
