'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { HotResponse, ChatMessage } from '@/types';

type TabType = 'summary' | 'trend' | 'chat';

interface AIInsightsProps {
  responses: HotResponse[];
}

export function AIInsights({ responses }: AIInsightsProps) {
  const [activeTab, setActiveTab] = useState<TabType>('summary');
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState<any>(null);
  const [trend, setTrend] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSummary = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/summary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setSummary(data.summary || data.rawContent);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate summary');
    } finally {
      setLoading(false);
    }
  };

  const handleTrend = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/ai/trend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setTrend(data.trend || data.rawContent);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to analyze trends');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full glass rounded-2xl overflow-hidden">
      <div className="flex border-b border-white/10">
        {(['summary', 'trend', 'chat'] as TabType[]).map((tab) => (
          <button
            key={tab}
            onClick={() => {
              setActiveTab(tab);
              setError(null);
            }}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
              activeTab === tab
                ? 'text-neon-cyan border-b-2 border-neon-cyan bg-white/5'
                : 'text-white/60 hover:text-white/90'
            }`}
          >
            {tab === 'summary' ? '每日摘要' : tab === 'trend' ? '趋势分析' : 'AI 对话'}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto custom-scroll p-4">
        {error && (
          <div className="mb-3 rounded-lg bg-red-500/10 border border-red-500/30 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {activeTab === 'summary' && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {!summary && !loading && (
                <button
                  onClick={handleSummary}
                  className="w-full rounded-xl bg-gradient-to-r from-neon-cyan/20 to-neon-magenta/20 border border-white/10 py-3 text-sm text-white/90 hover:from-neon-cyan/30 hover:to-neon-magenta/30 transition-all cursor-pointer"
                >
                  生成今日热点摘要
                </button>
              )}
              {loading && <SummarySkeleton />}
              {summary && !loading && <SummaryView summary={summary} onRefresh={handleSummary} />}
            </motion.div>
          )}

          {activeTab === 'trend' && (
            <motion.div
              key="trend"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {!trend && !loading && (
                <button
                  onClick={handleTrend}
                  className="w-full rounded-xl bg-gradient-to-r from-neon-amber/20 to-platform-weibo/20 border border-white/10 py-3 text-sm text-white/90 hover:from-neon-amber/30 hover:to-platform-weibo/30 transition-all cursor-pointer"
                >
                  分析热点趋势
                </button>
              )}
              {loading && <SummarySkeleton />}
              {trend && !loading && <TrendView trend={trend} onRefresh={handleTrend} />}
            </motion.div>
          )}

          {activeTab === 'chat' && <ChatPanel responses={responses} />}
        </AnimatePresence>
      </div>
    </div>
  );
}

function SummarySkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="shimmer rounded-lg h-20" />
      ))}
    </div>
  );
}

function SummaryView({ summary, onRefresh }: { summary: any; onRefresh: () => void }) {
  return (
    <div className="space-y-4">
      {summary.highlights && (
        <div className="space-y-2">
          {summary.highlights.map((h: any, i: number) => (
            <div key={i} className="rounded-lg bg-white/5 border border-white/10 p-3">
              <div className="flex items-center gap-2 mb-1">
                <span
                  className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                    h.heatLevel === 'explosive'
                      ? 'bg-red-500/20 text-red-300'
                      : h.heatLevel === 'high'
                      ? 'bg-orange-500/20 text-orange-300'
                      : h.heatLevel === 'medium'
                      ? 'bg-yellow-500/20 text-yellow-300'
                      : 'bg-blue-500/20 text-blue-300'
                  }`}
                >
                  {h.heatLevel}
                </span>
                <h4 className="text-sm font-semibold text-white/90">{h.title}</h4>
              </div>
              <p className="text-xs text-white/60 mb-1">{h.summary}</p>
              <div className="flex gap-1 flex-wrap">
                {h.platforms?.map((p: string) => (
                  <span key={p} className="text-xs text-white/60">
                    #{p}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      {summary.keywords && (
        <div className="flex flex-wrap gap-2">
          {summary.keywords.map((kw: string) => (
            <span
              key={kw}
              className="px-2 py-1 rounded-full bg-neon-magenta/10 border border-neon-magenta/30 text-xs text-neon-magenta"
            >
              {kw}
            </span>
          ))}
        </div>
      )}
      <button
        onClick={onRefresh}
        className="w-full rounded-lg bg-white/5 border border-white/10 py-2 text-xs text-white/70 hover:bg-white/10 transition-colors cursor-pointer"
      >
        重新生成
      </button>
    </div>
  );
}

function TrendView({ trend, onRefresh }: { trend: any; onRefresh: () => void }) {
  // If trend is a string (raw text fallback), display it directly
  if (typeof trend === 'string') {
    return (
      <div className="space-y-3">
        <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-xs text-white/70 leading-relaxed whitespace-pre-wrap max-h-[400px] overflow-y-auto custom-scroll">
          {trend}
        </div>
        <button
          onClick={onRefresh}
          className="w-full rounded-lg bg-white/5 border border-white/10 py-2 text-xs text-white/70 hover:bg-white/10 transition-colors cursor-pointer"
        >
          重新分析
        </button>
      </div>
    );
  }

  const sections = [
    { key: 'rising', label: '上升', color: 'text-green-400', icon: '↑' },
    { key: 'emerging', label: '新兴', color: 'text-neon-cyan', icon: '✦' },
    { key: 'declining', label: '下降', color: 'text-red-400', icon: '↓' },
    { key: 'spreading', label: '扩散', color: 'text-neon-magenta', icon: '◈' },
  ];

  return (
    <div className="space-y-4">
      {sections.map((sec) => {
        const items = trend[sec.key] || [];
        if (items.length === 0) return null;
        return (
          <div key={sec.key}>
            <h4 className={`text-xs font-medium mb-2 ${sec.color}`}>
              {sec.icon} {sec.label} ({items.length})
            </h4>
            <div className="space-y-1">
              {items.slice(0, 5).map((item: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded bg-white/3 px-2 py-1.5 text-xs"
                >
                  <span className="text-white/70 truncate">{item.title}</span>
                  <span className="text-white/60 ml-2 shrink-0">
                    {item.change !== undefined
                      ? `${item.change > 0 ? '+' : ''}${item.change}%`
                      : item.platforms
                      ? item.platforms.join(',')
                      : item.platform}
                  </span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <button
        onClick={onRefresh}
        className="w-full rounded-lg bg-white/5 border border-white/10 py-2 text-xs text-white/70 hover:bg-white/10 transition-colors cursor-pointer"
      >
        重新分析
      </button>
    </div>
  );
}

function ChatPanel({ responses }: { responses: HotResponse[] }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  const handleSend = useCallback(async () => {
    if (!input.trim() || streaming) return;

    const userMsg: ChatMessage = { role: 'user', content: input.trim() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setStreaming(true);

    const assistantMsg: ChatMessage = { role: 'assistant', content: '' };
    setMessages((prev) => [...prev, assistantMsg]);

    try {
      const controller = new AbortController();
      abortRef.current = controller;

      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMsg.content,
          context: { topics: responses },
        }),
        signal: controller.signal,
      });

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const text = decoder.decode(value);
        const lines = text.split('\n');
        for (const line of lines) {
          if (line.startsWith('data: ') && line !== 'data: [DONE]') {
            try {
              const { content } = JSON.parse(line.slice(6));
              if (content) {
                setMessages((prev) => {
                  const updated = [...prev];
                  updated[updated.length - 1] = {
                    role: 'assistant',
                    content: updated[updated.length - 1].content + content,
                  };
                  return updated;
                });
              }
            } catch {}
          }
        }
      }
    } catch (e) {
      setMessages((prev) => {
        const updated = [...prev];
        updated[updated.length - 1] = {
          role: 'assistant',
          content: '抱歉，发生了错误：' + (e instanceof Error ? e.message : '未知错误'),
        };
        return updated;
      });
    } finally {
      setStreaming(false);
      abortRef.current = null;
    }
  }, [input, streaming, responses]);

  return (
    <div className="flex flex-col h-full -m-4">
      <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-3 min-h-[200px]">
        {messages.length === 0 && (
          <div className="text-center text-white/50 text-sm py-8">
            <p>我是「热哨」助手</p>
            <p className="mt-1">问我任何关于热点的问题</p>
          </div>
        )}
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-3 py-2 text-sm ${
                msg.role === 'user'
                  ? 'bg-neon-cyan/20 text-white/90'
                  : 'bg-white/5 text-white/80'
              }`}
            >
              {msg.content || (streaming && i === messages.length - 1 ? '思考中…' : '')}
            </div>
          </div>
        ))}
      </div>
      <div className="p-3 border-t border-white/10 flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="问点什么…"
          aria-label="输入你的问题"
          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white/80 placeholder:text-white/40 focus:outline-none focus:border-neon-cyan/50"
          disabled={streaming}
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || streaming}
          aria-label={streaming ? '正在发送' : '发送消息'}
          className="rounded-lg bg-neon-cyan/20 border border-neon-cyan/30 px-4 py-2 text-sm text-neon-cyan hover:bg-neon-cyan/30 transition-colors disabled:opacity-30 cursor-pointer"
        >
          {streaming ? '…' : '发送'}
        </button>
      </div>
    </div>
  );
}
