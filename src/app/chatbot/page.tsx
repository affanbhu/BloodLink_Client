
"use client";

import { useState } from "react";

type Message = {
  id: number;
  role: "user" | "assistant";
  text: string;
};

const suggestions = [
  "Who can donate blood?",
  "How often can I donate blood?",
  "How should I prepare for donation?",
  "What happens during blood donation?",
];

function getAnswer(question: string): string {
  const q = question.toLowerCase();

  if (q.includes("who") || q.includes("eligible") || q.includes("can donate")) {
    return "In general, healthy adults may be eligible to donate blood. Eligibility depends on factors such as age, weight, health, medications, and local blood donation guidelines. A qualified donation center must assess your eligibility before donation.";
  }

  if (q.includes("how often") || q.includes("frequency") || q.includes("again")) {
    return "The interval between donations depends on the type of donation and local guidelines. For whole blood, many donation services require at least 8 weeks between donations. Always follow the advice of your local blood donation center.";
  }

  if (q.includes("prepare") || q.includes("before donation") || q.includes("eat")) {
    return "Before donating, get enough sleep, eat a healthy meal, drink plenty of water, and bring the required identification. Avoid donating if you feel unwell. Follow the instructions provided by your donation center.";
  }

  if (q.includes("process") || q.includes("happen") || q.includes("during")) {
    return "The donation process generally includes registration, a health screening, blood collection, and a short recovery period. The collection itself often takes around 8–10 minutes for whole blood, although the full visit takes longer.";
  }

  if (q.includes("blood group") || q.includes("blood type") || q.includes("compatible")) {
    return "Blood compatibility depends on ABO and Rh blood groups. O negative red blood cells are often used in emergencies when the recipient's blood type is unknown, but compatibility testing and clinical judgment are still essential before transfusion.";
  }

  if (q.includes("after donation") || q.includes("recovery") || q.includes("afterwards")) {
    return "After donating, rest briefly, drink fluids, and have a snack. Avoid strenuous activity for the period recommended by the donation center. If you feel dizzy or unwell, sit or lie down and ask staff for help.";
  }

  if (q.includes("pain") || q.includes("hurt")) {
    return "You may feel a brief pinch when the needle is inserted. Most donors tolerate the process well. If you feel pain, dizziness, or discomfort, tell the donation staff immediately.";
  }

  if (q.includes("water") || q.includes("drink")) {
    return "Staying hydrated before and after donation is helpful. Drink water regularly and follow the hydration guidance provided by your donation center.";
  }

  if (q.includes("thank")) {
    return "You're welcome! Thank you for supporting the BloodLink community. Every voluntary donor can make a meaningful difference.";
  }

  return "I can help with general information about blood donation, eligibility, preparation, donation procedures, blood groups, and recovery. Try one of the suggested questions. For personal medical concerns, please speak with a qualified healthcare professional.";
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hello! I'm the BloodLink Donation Assistant. I can answer general questions about blood donation. How can I help you today?",
    },
  ]);

  const [input, setInput] = useState("");

  function sendMessage(text: string) {
    const question = text.trim();

    if (!question) return;

    const userMessage: Message = {
      id: Date.now(),
      role: "user",
      text: question,
    };

    const assistantMessage: Message = {
      id: Date.now() + 1,
      role: "assistant",
      text: getAnswer(question),
    };

    setMessages((previous) => [
      ...previous,
      userMessage,
      assistantMessage,
    ]);

    setInput("");
  }

  return (
    <main className="min-h-screen bg-[#fafafa] text-[#202124]">
      <nav className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <a href="/" className="text-2xl font-extrabold tracking-tight text-[#991b1b]">
            BloodLink<span className="text-gray-900">.</span>
          </a>

          <div className="flex items-center gap-5 text-sm font-medium">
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
            Blood Donation Assistant
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-red-100 md:text-base">
            Ask questions and learn general information about blood donation,
            donor preparation, eligibility, and recovery.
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
              <h2 className="font-bold">BloodLink Assistant</h2>
              <p className="mt-1 text-xs text-green-700">
                <span className="mr-1">●</span>
                General information support
              </p>
            </div>
            <div className="ml-auto rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">
              Demo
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
                  className={`max-w-[85%] rounded-2xl px-5 py-4 text-sm leading-7 ${
                    message.role === "user"
                      ? "rounded-br-sm bg-[#991b1b] text-white"
                      : "rounded-bl-sm border border-gray-200 bg-white text-gray-700 shadow-sm"
                  }`}
                >
                  {message.text}
                </div>
              </div>
            ))}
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
                  onClick={() => sendMessage(suggestion)}
                  className="rounded-full border border-gray-200 px-4 py-2 text-xs font-medium text-gray-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
                >
                  {suggestion}
                </button>
              ))}
            </div>

            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage(input);
              }}
              className="flex gap-3"
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask a blood donation question..."
                className="min-w-0 flex-1 rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-red-600 focus:ring-2 focus:ring-red-100"
              />

              <button
                type="submit"
                disabled={!input.trim()}
                className="rounded-xl bg-[#991b1b] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#7f1d1d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Send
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
                This assistant provides general educational information only.
                It does not provide medical diagnoses, treatment, or personal
                eligibility decisions. Always consult a qualified healthcare
                professional or authorized blood donation center for medical
                advice.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-gray-400">
          BloodLink Assistant · Demo response system · Not a substitute for professional medical advice
        </p>
      </section>

      <footer className="border-t border-gray-200 bg-white px-5 py-7 text-center text-sm text-gray-500">
        © 2026 BloodLink. Connecting donors, saving lives.
      </footer>
    </main>
  );
}
