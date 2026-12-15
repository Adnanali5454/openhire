import axios, { AxiosInstance } from 'axios';
import env from './env';

// ─── Ollama (local) ────────────────────────────────────────────────────────

class OllamaClient {
  private client: AxiosInstance;
  baseUrl: string;
  model: string;

  constructor(baseUrl: string = env.OLLAMA_BASE_URL, model: string = env.OLLAMA_MODEL) {
    this.baseUrl = baseUrl;
    this.model = model;
    this.client = axios.create({
      baseURL: baseUrl,
      timeout: env.OLLAMA_TIMEOUT,
    });
  }

  async generate(prompt: string, systemPrompt?: string, temperature = 0.7): Promise<string> {
    const fullPrompt = systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt;
    const response = await this.client.post('/api/generate', {
      model: this.model,
      prompt: fullPrompt,
      stream: false,
      temperature,
    });
    return response.data.response || '';
  }

  async checkHealth(): Promise<boolean> {
    try {
      const response = await this.client.get('/api/tags');
      return response.status === 200;
    } catch {
      return false;
    }
  }
}

// ─── Anthropic Claude (cloud fallback) ────────────────────────────────────

class AnthropicClient {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = env.ANTHROPIC_MODEL) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string, systemPrompt?: string, temperature = 0.7): Promise<string> {
    const body: any = {
      model: this.model,
      max_tokens: 4096,
      temperature,
      messages: [{ role: 'user', content: prompt }],
    };
    if (systemPrompt) body.system = systemPrompt;

    const response = await axios.post('https://api.anthropic.com/v1/messages', body, {
      headers: {
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
        'content-type': 'application/json',
      },
      timeout: 60000,
    });

    return response.data.content?.[0]?.text || '';
  }

  checkHealth(): boolean {
    return !!this.apiKey;
  }
}

// ─── OpenAI (secondary cloud fallback) ───────────────────────────────────

class OpenAIClient {
  private apiKey: string;
  private model: string;

  constructor(apiKey: string, model: string = env.OPENAI_MODEL) {
    this.apiKey = apiKey;
    this.model = model;
  }

  async generate(prompt: string, systemPrompt?: string, temperature = 0.7): Promise<string> {
    const messages: any[] = [];
    if (systemPrompt) messages.push({ role: 'system', content: systemPrompt });
    messages.push({ role: 'user', content: prompt });

    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      { model: this.model, messages, temperature, max_tokens: 4096 },
      {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'content-type': 'application/json',
        },
        timeout: 60000,
      }
    );

    return response.data.choices?.[0]?.message?.content || '';
  }

  checkHealth(): boolean {
    return !!this.apiKey;
  }
}

// ─── Unified AI Client (auto-fallback) ───────────────────────────────────

export class UnifiedAIClient {
  private ollama: OllamaClient;
  private anthropic: AnthropicClient | null;
  private openai: OpenAIClient | null;
  private provider: string;

  constructor() {
    this.ollama = new OllamaClient();
    this.anthropic = env.ANTHROPIC_API_KEY ? new AnthropicClient(env.ANTHROPIC_API_KEY) : null;
    this.openai = env.OPENAI_API_KEY ? new OpenAIClient(env.OPENAI_API_KEY) : null;
    this.provider = env.AI_PROVIDER;
  }

  async generate(prompt: string, systemPrompt?: string, temperature = 0.7): Promise<string> {
    if (this.provider === 'anthropic') {
      if (!this.anthropic) throw new Error('ANTHROPIC_API_KEY not configured');
      return this.anthropic.generate(prompt, systemPrompt, temperature);
    }

    if (this.provider === 'openai') {
      if (!this.openai) throw new Error('OPENAI_API_KEY not configured');
      return this.openai.generate(prompt, systemPrompt, temperature);
    }

    if (this.provider === 'ollama') {
      return this.ollama.generate(prompt, systemPrompt, temperature);
    }

    // auto: try Ollama → Anthropic → OpenAI
    const ollamaHealthy = await this.ollama.checkHealth();
    if (ollamaHealthy) {
      try {
        return await this.ollama.generate(prompt, systemPrompt, temperature);
      } catch {
        console.warn('[AI] Ollama failed, trying cloud fallback');
      }
    } else {
      console.warn('[AI] Ollama unavailable, using cloud fallback');
    }

    if (this.anthropic) {
      try {
        return await this.anthropic.generate(prompt, systemPrompt, temperature);
      } catch {
        console.warn('[AI] Anthropic failed, trying OpenAI');
      }
    }

    if (this.openai) {
      return this.openai.generate(prompt, systemPrompt, temperature);
    }

    throw new Error('No AI provider available. Configure ANTHROPIC_API_KEY or run Ollama locally.');
  }

  async checkHealth(): Promise<{ provider: string; healthy: boolean; fallbacks: string[] }> {
    const ollamaOk = await this.ollama.checkHealth();
    const fallbacks: string[] = [];
    if (this.anthropic) fallbacks.push('anthropic');
    if (this.openai) fallbacks.push('openai');

    const activeProvider = ollamaOk ? 'ollama' : fallbacks[0] || 'none';
    return {
      provider: activeProvider,
      healthy: ollamaOk || fallbacks.length > 0,
      fallbacks,
    };
  }
}

const aiClient = new UnifiedAIClient();
export default aiClient;

// Keep named export for backward compat
export const ollamaClient = new OllamaClient();
