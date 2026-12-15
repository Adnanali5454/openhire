'use client'

import { useState, useEffect, useCallback } from 'react'
import { CheckCircle, XCircle, AlertCircle, RefreshCw, Cpu, Zap, Server, Key } from 'lucide-react'
import { aiHealthApi } from '@/lib/api'

interface AIConfig {
  provider: string
  ollamaUrl: string
  ollamaModel: string
  hasAnthropicKey: boolean
  hasOpenAIKey: boolean
  anthropicModel: string
  openaiModel: string
}

interface AIStatusData {
  provider: string
  healthy: boolean
  fallbacks: string[]
  config: AIConfig
  availableModels: string[]
}

interface TestResult {
  connected: boolean
  models: string[]
  message: string
}

function StatusBadge({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium"
      style={{
        backgroundColor: ok ? 'rgba(74,222,128,0.1)' : 'rgba(239,68,68,0.1)',
        color: ok ? '#4ade80' : '#ef4444',
      }}
    >
      {ok ? <CheckCircle size={10} /> : <XCircle size={10} />}
      {label}
    </span>
  )
}

const PROVIDER_INFO: Record<string, { name: string; color: string; desc: string }> = {
  ollama: { name: 'Ollama (Local)', color: '#00E5FF', desc: 'Self-hosted on your machine — no API costs' },
  anthropic: { name: 'Anthropic Claude', color: '#d1bcff', desc: 'Cloud fallback — requires ANTHROPIC_API_KEY' },
  openai: { name: 'OpenAI GPT', color: '#4ade80', desc: 'Cloud fallback — requires OPENAI_API_KEY' },
  none: { name: 'No provider', color: '#ef4444', desc: 'No AI provider configured or reachable' },
}

const RECOMMENDED_MODELS = [
  { name: 'llama3.1:8b', desc: 'Best balance — fast, accurate, ~5 GB RAM' },
  { name: 'llama3.1:70b', desc: 'Highest accuracy — needs 48+ GB RAM' },
  { name: 'mistral:7b', desc: 'Lightweight alternative — ~4 GB RAM' },
  { name: 'mixtral:8x7b', desc: 'High accuracy mixture-of-experts — ~26 GB RAM' },
  { name: 'phi3:mini', desc: 'Ultra-fast, low RAM — good for simple tasks' },
]

export default function AIHealthPage() {
  const [status, setStatus] = useState<AIStatusData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [testUrl, setTestUrl] = useState('')
  const [testing, setTesting] = useState(false)
  const [testResult, setTestResult] = useState<TestResult | null>(null)

  const fetchStatus = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await aiHealthApi.getStatus()
      setStatus((res.data as any)?.data || res.data)
    } catch {
      setError('Could not reach backend. Is the server running?')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStatus()
  }, [fetchStatus])

  const handleTest = async () => {
    setTesting(true)
    setTestResult(null)
    try {
      const res = await aiHealthApi.testConnection(testUrl || undefined)
      setTestResult((res.data as any)?.data || res.data)
    } catch {
      setTestResult({ connected: false, models: [], message: 'Request failed — check backend connection' })
    } finally {
      setTesting(false)
    }
  }

  const activeProvider = PROVIDER_INFO[status?.provider || 'none'] || PROVIDER_INFO['none']

  return (
    <div className="p-4 md:p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-bold font-headline text-white">AI Engine</h2>
          <p className="text-slate-400 text-sm mt-1">Live status, LLM configuration, and provider health</p>
        </div>
        <button
          onClick={fetchStatus}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          style={{ backgroundColor: '#1c2026', color: '#00E5FF', border: '1px solid rgba(0,229,255,0.2)' }}
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-xl p-4 flex items-center gap-3" style={{ backgroundColor: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
          <AlertCircle size={16} className="text-red-400 flex-shrink-0" />
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {/* Live Status Banner */}
      <div
        className="rounded-2xl p-5 border"
        style={{ backgroundColor: '#1c2026', borderColor: status?.healthy ? 'rgba(74,222,128,0.2)' : 'rgba(239,68,68,0.2)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: loading ? 'rgba(100,116,139,0.15)' : status?.healthy ? 'rgba(74,222,128,0.1)' : 'rgba(239,68,68,0.1)' }}
            >
              <Cpu size={22} style={{ color: loading ? '#64748b' : status?.healthy ? '#4ade80' : '#ef4444' }} />
            </div>
            <div>
              <p className="font-bold text-white text-lg" style={{ color: activeProvider.color }}>
                {loading ? 'Checking…' : activeProvider.name}
              </p>
              <p className="text-xs text-slate-400">{activeProvider.desc}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {!loading && status && (
              <>
                <StatusBadge ok={status.healthy} label={status.healthy ? 'Healthy' : 'Degraded'} />
                {status.fallbacks.map((fb) => (
                  <StatusBadge key={fb} ok label={`${fb} available`} />
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Current Configuration */}
        <div className="rounded-2xl p-5 border border-white/5 space-y-3" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Server size={15} style={{ color: '#00E5FF' }} /> Current Configuration
          </h3>

          {loading ? (
            <div className="space-y-2">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 rounded-xl animate-pulse" style={{ backgroundColor: '#262a31' }} />
              ))}
            </div>
          ) : status ? (
            <div className="space-y-2">
              {[
                { label: 'Active Provider', value: status.config.provider },
                { label: 'Ollama URL', value: status.config.ollamaUrl },
                { label: 'Ollama Model', value: status.config.ollamaModel },
                { label: 'Anthropic Model', value: status.config.anthropicModel, dim: !status.config.hasAnthropicKey },
                { label: 'OpenAI Model', value: status.config.openaiModel, dim: !status.config.hasOpenAIKey },
              ].map(({ label, value, dim }) => (
                <div key={label} className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: '#262a31' }}>
                  <span className="text-xs text-slate-400">{label}</span>
                  <span className="text-xs font-mono" style={{ color: dim ? '#475569' : '#dfe2eb' }}>{value}</span>
                </div>
              ))}
              <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: '#262a31' }}>
                <span className="text-xs text-slate-400">Anthropic API Key</span>
                <StatusBadge ok={status.config.hasAnthropicKey} label={status.config.hasAnthropicKey ? 'Set' : 'Not set'} />
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl" style={{ backgroundColor: '#262a31' }}>
                <span className="text-xs text-slate-400">OpenAI API Key</span>
                <StatusBadge ok={status.config.hasOpenAIKey} label={status.config.hasOpenAIKey ? 'Set' : 'Not set'} />
              </div>
            </div>
          ) : null}

          <p className="text-xs text-slate-500 pt-1">
            To change provider or model, update environment variables in <code className="text-slate-400">apps/backend/.env</code> and restart.
          </p>
        </div>

        {/* Available Ollama Models */}
        <div className="rounded-2xl p-5 border border-white/5 space-y-3" style={{ backgroundColor: '#1c2026' }}>
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Zap size={15} style={{ color: '#d1bcff' }} /> Installed Ollama Models
          </h3>

          {loading ? (
            <div className="space-y-2">
              {[1, 2].map((i) => <div key={i} className="h-8 rounded-xl animate-pulse" style={{ backgroundColor: '#262a31' }} />)}
            </div>
          ) : status?.availableModels && status.availableModels.length > 0 ? (
            <div className="space-y-1.5">
              {status.availableModels.map((model) => (
                <div
                  key={model}
                  className="flex items-center justify-between px-3 py-2 rounded-xl"
                  style={{ backgroundColor: '#262a31' }}
                >
                  <span className="text-xs font-mono text-slate-200">{model}</span>
                  {model === status.config.ollamaModel && (
                    <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                      active
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl p-4 text-center" style={{ backgroundColor: '#262a31' }}>
              <p className="text-xs text-slate-400 mb-2">No models found — Ollama may not be running.</p>
              <p className="text-xs text-slate-500">
                Install a model with: <code className="text-slate-400">ollama pull llama3.1:8b</code>
              </p>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-slate-300 mb-2">Recommended models:</p>
            <div className="space-y-1">
              {RECOMMENDED_MODELS.map((m) => (
                <div key={m.name} className="flex items-start gap-2">
                  <code className="text-xs text-cyan-400 flex-shrink-0">{m.name}</code>
                  <span className="text-xs text-slate-500">{m.desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Test Connection */}
      <div className="rounded-2xl p-5 border border-white/5 space-y-4" style={{ backgroundColor: '#1c2026' }}>
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Key size={15} style={{ color: '#fcd34d' }} /> Test Ollama Connection
        </h3>
        <p className="text-xs text-slate-400">
          Enter your Ollama base URL to verify it's reachable. Leave blank to test the currently configured URL.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            value={testUrl}
            onChange={(e) => setTestUrl(e.target.value)}
            placeholder={status?.config.ollamaUrl || 'http://localhost:11434'}
            className="flex-1 text-sm rounded-xl px-4 py-2.5 outline-none font-mono"
            style={{ backgroundColor: '#262a31', border: '1px solid rgba(255,255,255,0.06)', color: '#dfe2eb' }}
          />
          <button
            onClick={handleTest}
            disabled={testing}
            className="px-5 py-2.5 rounded-xl text-sm font-bold transition-opacity hover:opacity-90 flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #00E5FF, #00c8e0)', color: '#001f24', opacity: testing ? 0.6 : 1 }}
          >
            {testing ? 'Testing…' : 'Test'}
          </button>
        </div>

        {testResult && (
          <div
            className="rounded-xl p-4"
            style={{
              backgroundColor: testResult.connected ? 'rgba(74,222,128,0.08)' : 'rgba(239,68,68,0.08)',
              border: `1px solid ${testResult.connected ? 'rgba(74,222,128,0.2)' : 'rgba(239,68,68,0.2)'}`,
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              {testResult.connected ? <CheckCircle size={14} className="text-green-400" /> : <XCircle size={14} className="text-red-400" />}
              <span className="text-sm font-medium" style={{ color: testResult.connected ? '#4ade80' : '#ef4444' }}>
                {testResult.message}
              </span>
            </div>
            {testResult.models.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {testResult.models.map((m) => (
                  <code key={m} className="text-xs px-2 py-0.5 rounded-lg" style={{ backgroundColor: 'rgba(0,229,255,0.1)', color: '#00E5FF' }}>
                    {m}
                  </code>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl p-4 space-y-2" style={{ backgroundColor: '#262a31' }}>
          <p className="text-xs font-semibold text-white">Setup instructions</p>
          <ol className="space-y-1 list-decimal list-inside">
            {[
              'Install Ollama: brew install ollama (macOS) or https://ollama.ai',
              'Pull a model: ollama pull llama3.1:8b',
              'Ollama runs on http://localhost:11434 by default',
              'Set OLLAMA_BASE_URL and OLLAMA_MODEL in apps/backend/.env',
              'Set AI_PROVIDER=ollama (or auto for fallback chain)',
            ].map((step, i) => (
              <li key={i} className="text-xs text-slate-400">{step}</li>
            ))}
          </ol>
        </div>
      </div>

      {/* Env vars quick reference */}
      <div className="rounded-2xl p-5 border border-white/5" style={{ backgroundColor: '#1c2026' }}>
        <h3 className="font-semibold text-white mb-4">Environment Variables Reference</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[500px]">
            <thead>
              <tr className="border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
                <th className="text-left py-2 text-slate-400 font-medium">Variable</th>
                <th className="text-left py-2 text-slate-400 font-medium">Default</th>
                <th className="text-left py-2 text-slate-400 font-medium">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
              {[
                { key: 'AI_PROVIDER', def: 'auto', desc: 'ollama | anthropic | openai | auto (tries Ollama first, falls back to cloud)' },
                { key: 'OLLAMA_BASE_URL', def: 'http://localhost:11434', desc: 'URL where Ollama is running' },
                { key: 'OLLAMA_MODEL', def: 'llama3.1:8b', desc: 'Model name to use (must be pulled first)' },
                { key: 'OLLAMA_TIMEOUT', def: '60000', desc: 'Request timeout in ms (LLMs can be slow)' },
                { key: 'ANTHROPIC_API_KEY', def: '—', desc: 'Cloud fallback — get from console.anthropic.com' },
                { key: 'ANTHROPIC_MODEL', def: 'claude-haiku-4-5-20251001', desc: 'Anthropic model ID' },
                { key: 'OPENAI_API_KEY', def: '—', desc: 'Cloud fallback — get from platform.openai.com' },
                { key: 'OPENAI_MODEL', def: 'gpt-4o-mini', desc: 'OpenAI model ID' },
              ].map(({ key, def, desc }) => (
                <tr key={key}>
                  <td className="py-2 pr-4"><code className="text-cyan-400">{key}</code></td>
                  <td className="py-2 pr-4 text-slate-500 font-mono">{def}</td>
                  <td className="py-2 text-slate-400">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
