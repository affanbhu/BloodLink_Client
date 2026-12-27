"use client";

import Brand from "@/components/brand";
import { apiRequest } from "@/lib/api";
import { useState } from "react";

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
};

type ChatResponse = {
  success: boolean;
  answer?: string;
  message?: string;
};

const suggestions = [
  "Who can donate blood?",
  "How often can I donate blood?",
  "How should I prepare for donation?",
  "What happens during blood donation?",
];

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hello! I'm the BloodLink AI Donation Assistant. Ask me anything about blood donation, preparation, eligibility, or recovery.",
    },
  ]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const question = text.trim();

    if (!question || loading) return;

    if (question.length > 2000) {
      setMessages((previous) => [
        ...previous,
        {
          id: Date.now(),
          role: "assistant",
          text: "Please keep your question under 2000 characters.",
        },
      ]);
      return;
    }

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      text: question,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setLoading(true);

    try {
      const result = await apiRequest<ChatResponse>("/api/chatbot", {
        method: "POST",
        body: JSON.stringify({ message: question }),
      });

      if (!result.success || !result.answer) {
        throw new Error(result.message || "The assistant could not answer.");
      }

      setMessages((previous) => [
        ...previous,
        {
          id: Date.now(),
          role: "assistant",
          text: result.answer!,
        },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          id: Date.now(),
          role: "assistant",
          text:
            error instanceof Error
              ? error.message
              : "Unable to contact the AI assistant. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Brand />

          <div className="flex flex-wrap items-center justify-end gap-2 text-xs font-medium sm:gap-5 sm:text-sm">
            <a href="/dashboard" className="text-gray-600 hover:text-red-700">
              Dashboard
            </a>
            <a href="/search" className="text-gray-600 hover:text-red-700">
              Find Donors
            </a>
            <a href="/funding" className="text-gray-600 hover:text-red-700">
              Funding
            </a>
          </div>
        </div>
      </nav>

      <section className="bg-[#7f1d1d] px-5 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-200">
            BloodLink Support
          </p>
          <h1 className="mt-3 text-3xl font-extrabold md:text-4xl">
            Blood Donation AI Assistant
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-red-100 md:text-base">
            Get AI-powered general information about blood donation,
            preparation, eligibility, blood groups, and recovery.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8">
        <div className="overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-4 border-b border-gray-100 px-5 py-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-2xl text-red-700">
              ♥
            </div>

            <div>
              <h2 className="font-bold">BloodLink AI Assistant</h2>
              <p className="mt-1 text-xs text-green-700">
                <span className="mr-1">●</span>
                Gemini AI powered support
              </p>
            </div>

            <div className="ml-auto rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              AI Assistant
            </div>
          </div>

          <div className="min-h-[380px] space-y-5 bg-[#fcfcfc] p-5 md:p-7">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-5 py-4 text-sm leading-7 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-[#991b1b] text-white"
                      : "rounded-bl-sm border border-gray-200 bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-bl-sm border border-gray-200 bg-white px-5 py-4 text-sm text-gray-500 shadow-sm">
                  Gemini is thinking...
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-gray-100 bg-white p-5 md:p-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
              Suggested questions
            </p>

            <div className="mb-5 flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  disabled={loading}
                  onClick={() => void sendMessage(suggestion)}
                  className="rounded-full border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                void sendMessage(input);
              }}
              className="flex gap-3"
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={2000}
                disabled={loading}
                placeholder="Ask a blood donation question..."
                className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100 disabled:bg-gray-100"
              />

              <button
                type="submit"
                disabled={!input.trim() || loading}
                className="rounded-xl bg-[#991b1b] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Sending..." : "Send"}
              </button>
            </form>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex gap-3">
            <span className="text-xl">⚠️</span>
            <div>
              <h3 className="font-bold text-amber-900">
                Important Medical Disclaimer
              </h3>
              <p className="mt-2 text-sm leading-6 text-amber-800">
                This AI assistant provides general educational information
                only. It does not provide medical diagnoses, treatment, or
                personal eligibility decisions. Always consult a qualified
                healthcare professional or authorized blood donation center
                for medical advice.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          BloodLink AI Assistant · Powered by Gemini · Not a substitute for
          professional medical advice
        </p>
      </section>

      <footer className="border-t border-gray-200 bg-white px-5 py-7 text-center text-sm text-gray-500">
        © 2026 BloodLink. Connecting donors, saving lives.
      </footer>
    </main>
  );
}
