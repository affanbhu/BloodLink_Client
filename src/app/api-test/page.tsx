"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "@/lib/api";

interface HealthResponse {
  success: boolean;
  message: string;
  timestamp: string;
}

export default function ApiTestPage() {
  const [result, setResult] = useState("Checking server connection...");

  useEffect(() => {
    apiRequest<HealthResponse>("/api/health")
      .then((data) => setResult(data.message))
      .catch((error: Error) => setResult(`Connection failed: ${error.message}`));
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
      <div className="rounded-xl bg-white p-10 text-center shadow-lg">
        <h1 className="mb-4 text-2xl font-bold">BloodLink API Test</h1>
        <p className="text-lg">{result}</p>
      </div>
    </main>
  );
}
