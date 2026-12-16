export interface SpecSection {
  id: string;
  titleEN: string;
  titleES: string;
  contentEN: string;
  contentES: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

export interface SuboriginNode {
  id: string;
  name: string;
  realOrigin: string;
  suboriginName: string;
  isSuborigin: boolean;
  cookiesAccessible: boolean;
  geolocationAllowed: boolean;
  pluginsAllowed: boolean;
  lastMessage?: {
    from: string;
    text: string;
    eventOrigin: string;
    eventFinerOrigin: { origin: string; suborigin: string };
  };
}

export interface DesignerAppEntry {
  id: string;
  name: string;
  url: string;
  origin: string;
  role: string;
  suborigins: string[];
  allowPostMessage: boolean;
  allowCors: boolean;
  notes: string;
}

export interface BridgeValidationResult {
  allowed: boolean;
  samePhysicalOrigin: boolean;
  sameSuborigin: boolean;
  communicationMode: 'same-origin' | 'suborigin-isolated' | 'cross-origin-designer-peer';
  requestHeaders: Record<string, string>;
  responseHeaders: Record<string, string>;
  postMessageEvent: {
    origin: string;
    finerorigin: { origin: string; suborigin: string } | null;
  };
  reason: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
