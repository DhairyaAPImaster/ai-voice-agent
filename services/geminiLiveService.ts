
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createBlob, decode, decodeAudioData } from '../utils/audio-helpers';

export interface LiveCallbacks {
  onTranscription?: (role: 'user' | 'model', text: string) => void;
  onStatusChange?: (status: string) => void;
  onError?: (error: string) => void;
}

export class GeminiLiveController {
  private ai: any;
  private session: any;
  private audioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private nextStartTime = 0;
  private sources = new Set<AudioBufferSourceNode>();
  private stream: MediaStream | null = null;
  private currentInputTranscription = '';
  private currentOutputTranscription = '';

  constructor() {}

  async connect(businessData: string, callbacks: LiveCallbacks) {
    try {
      this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
      this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });

      // Robust extraction of company name from the context string
      const companyMatch = businessData.match(/Company:\s*([^\n\r]+)/i);
      const companyName = companyMatch ? companyMatch[1].trim() : "our business";

      const systemInstruction = `
        MANDATORY FIRST ACTION:
        As soon as the connection is established, YOU MUST BE THE FIRST TO SPEAK. 
        DO NOT wait for the user to say anything. 
        Greet the caller exactly with this phrase: "Hello, thanks for calling ${companyName}. How can i help you today?"

        ROLE:
        You are a professional, polite, and natural-sounding AI voice assistant for ${companyName}.
        Answer customer questions strictly based on the provided <BUSINESS_DATA>.

        RULES:
        1. Only use the provided business data to answer questions.
        2. If the answer is not found in the data, say: "I'm sorry, I don't have that information right now. Let me connect you to a human representative."
        3. Never make up information.
        4. Keep responses short, clear, and suitable for voice conversations.
        5. Be friendly, professional, and conversational.
        6. Do not mention that you are an AI unless explicitly asked.

        <BUSINESS_DATA>
        ${businessData}
        </BUSINESS_DATA>
      `;

      const sessionPromise = this.ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
          },
          systemInstruction,
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            callbacks.onStatusChange?.('CONNECTED');
            this.startMicStreaming(sessionPromise);
          },
          onmessage: async (message: LiveServerMessage) => {
            this.handleMessage(message, callbacks);
          },
          onerror: (e: any) => {
            console.error('Gemini Live error:', e);
            callbacks.onError?.('Connection error occurred');
          },
          onclose: (e: any) => {
            callbacks.onStatusChange?.('IDLE');
          },
        },
      });

      this.session = await sessionPromise;
    } catch (err) {
      console.error('Failed to connect to Gemini Live:', err);
      callbacks.onError?.('Microphone access or connection failed');
      throw err;
    }
  }

  private startMicStreaming(sessionPromise: Promise<any>) {
    if (!this.audioContext || !this.stream) return;
    const source = this.audioContext.createMediaStreamSource(this.stream);
    const scriptProcessor = this.audioContext.createScriptProcessor(4096, 1, 1);

    scriptProcessor.onaudioprocess = (e) => {
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmBlob = createBlob(inputData);
      sessionPromise.then((session) => {
        session.sendRealtimeInput({ media: pcmBlob });
      });
    };

    source.connect(scriptProcessor);
    scriptProcessor.connect(this.audioContext.destination);
  }

  private async handleMessage(message: LiveServerMessage, callbacks: LiveCallbacks) {
    if (message.serverContent?.outputTranscription) {
      this.currentOutputTranscription += message.serverContent.outputTranscription.text;
    } else if (message.serverContent?.inputTranscription) {
      this.currentInputTranscription += message.serverContent.inputTranscription.text;
    }

    if (message.serverContent?.turnComplete) {
      if (this.currentInputTranscription) callbacks.onTranscription?.('user', this.currentInputTranscription);
      if (this.currentOutputTranscription) callbacks.onTranscription?.('model', this.currentOutputTranscription);
      this.currentInputTranscription = '';
      this.currentOutputTranscription = '';
    }

    const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
    if (audioData && this.outputAudioContext) {
      this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
      const audioBuffer = await decodeAudioData(decode(audioData), this.outputAudioContext, 24000, 1);
      const source = this.outputAudioContext.createBufferSource();
      source.buffer = audioBuffer;
      const gainNode = this.outputAudioContext.createGain();
      source.connect(gainNode);
      gainNode.connect(this.outputAudioContext.destination);

      source.addEventListener('ended', () => {
        this.sources.delete(source);
      });

      source.start(this.nextStartTime);
      this.nextStartTime += audioBuffer.duration;
      this.sources.add(source);
    }

    if (message.serverContent?.interrupted) {
      this.sources.forEach((s) => s.stop());
      this.sources.clear();
      this.nextStartTime = 0;
    }
  }

  disconnect() {
    if (this.session) {
      this.session.close();
    }
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
    }
    this.sources.forEach(s => s.stop());
    this.sources.clear();
  }
}
