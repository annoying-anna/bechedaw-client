"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Loader2,
  MapPin,
  Package,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatBDT, formatConditionLabel } from "@/lib/format";
import { apiFetch } from "@/services/api";
import type { ListingCondition } from "@/types";

interface RecommendedListing {
  id: string;
  title: string;
  price: number;
  condition: ListingCondition;
  location: string;
  categoryName?: string;
  image?: string | null;
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  recommendedListings?: RecommendedListing[];
  isError?: boolean;
}

interface AssistantApiResponse {
  reply: string;
  recommendedListings: RecommendedListing[];
}

const STARTER_PROMPTS = [
  "Used iPhone under 30,000 BDT in Dhaka",
  "How do I become a verified seller?",
  "How does Stripe payment protection work?",
];

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "model",
  text: "Hi! I'm Bechedaw Assistant. Tell me what pre-owned item you're looking for (budget, condition, city), or ask how buying, selling, and Stripe payments work.",
};

export function BechedawAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [loading, messages, open]);

  const messageId = useRef(0);
  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${++messageId.current}`,
      role: "user",
      text,
    };

    const historyPayload = messages
      .filter((m) => m.id !== "welcome" && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await apiFetch<AssistantApiResponse>("/ai/assistant", {
        method: "POST",
        body: JSON.stringify({
          message: text,
          history: historyPayload,
        }),
      });

      const reply =
        res.data?.reply ||
        "I couldn't find a clear answer right now. Try rephrasing your question.";

      setMessages((prev) => [
        ...prev,
        {
          id: `m-${++messageId.current}`,
          role: "model",
          text: reply,
          recommendedListings: res.data?.recommendedListings ?? [],
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "Bechedaw Assistant is temporarily unavailable. Please try again later.";

      setMessages((prev) => [
        ...prev,
        {
          id: `e-${++messageId.current}`,
          role: "model",
          text: msg,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
    setInput("");
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3 print:hidden">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            role="dialog"
            aria-label="Bechedaw Assistant"
            className="flex h-[min(560px,calc(100vh-110px))] w-[min(390px,calc(100vw-40px))] flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-primary px-4 py-3 text-primary-foreground">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15">
                  <Bot className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold">Bechedaw Assistant</p>
                  <p className="text-[11px] text-primary-foreground/80">
                    Grounded in live listings
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  aria-label="Clear chat"
                  className="rounded-md p-1.5 text-primary-foreground/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close assistant"
                  className="rounded-md p-1.5 text-primary-foreground/80 transition-colors hover:bg-white/15 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto bg-muted/20 p-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col gap-2 ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "rounded-br-sm bg-primary text-primary-foreground"
                        : msg.isError
                          ? "rounded-bl-sm border border-destructive/30 bg-destructive/10 text-destructive"
                          : "rounded-bl-sm border border-border bg-card text-foreground shadow-sm"
                    }`}
                  >
                    {msg.text}
                  </div>

                  {msg.recommendedListings &&
                    msg.recommendedListings.length > 0 && (
                      <div className="w-full space-y-2 pt-1">
                        {msg.recommendedListings.map((item) => (
                          <Link
                            key={item.id}
                            href={`/listings/${item.id}`}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-xl border border-border bg-card p-2 transition-colors hover:border-primary/50 hover:bg-muted/30"
                          >
                            <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                              {item.image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={item.image}
                                  alt={item.title}
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                                  <Package className="h-4 w-4" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1 space-y-1">
                              <p className="line-clamp-1 text-xs font-semibold text-foreground">
                                {item.title}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-primary">
                                  {formatBDT(item.price)}
                                </span>
                                <Badge
                                  variant="outline"
                                  className="px-1.5 py-0 text-[10px]"
                                >
                                  {formatConditionLabel(item.condition)}
                                </Badge>
                              </div>
                              <p className="flex items-center gap-1 truncate text-[10px] text-muted-foreground">
                                <MapPin className="h-3 w-3 shrink-0 text-primary" />
                                {item.location}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                </div>
              ))}

              {/* Starter prompts on empty conversation */}
              {messages.length === 1 && !loading && (
                <div className="space-y-1.5 pt-2">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Try asking
                  </p>
                  <div className="flex flex-col gap-1.5">
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendMessage(prompt)}
                        className="rounded-lg border border-border bg-card px-3 py-2 text-left text-xs text-foreground transition-colors hover:border-primary/50 hover:bg-primary/5"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {loading && (
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2.5 text-xs text-muted-foreground w-fit">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                  Searching real listings...
                </div>
              )}

              <div ref={endRef} />
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-border bg-card p-3"
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about listings or how it works..."
                disabled={loading}
                maxLength={800}
                className="h-9 flex-1 text-sm"
              />
              <Button
                type="submit"
                size="icon"
                disabled={loading || !input.trim()}
                aria-label="Send message"
                className="h-9 w-9 shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close Bechedaw Assistant" : "Open Bechedaw Assistant"}
        className="flex h-12 items-center gap-2 rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-lg transition-transform hover:scale-105 hover:bg-primary/95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        {open ? (
          <X className="h-5 w-5" />
        ) : (
          <Sparkles className="h-5 w-5" />
        )}
        <span className="hidden sm:inline">
          {open ? "Close" : "Ask AI"}
        </span>
      </button>
    </div>
  );
}
