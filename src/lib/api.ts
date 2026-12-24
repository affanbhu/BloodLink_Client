const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL is not configured. Check NEXT_PUBLIC_API_URL.");
  }

  let response: Response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      credentials: "include",
    });
  } catch {
    throw new Error(
      "Unable to connect to the BloodLink server. Please check your connection."
    );
  }

  const responseText = await response.text();

  let data: Record<string, unknown> = {};

  if (responseText) {
    try {
      data = JSON.parse(responseText) as Record<string, unknown>;
    } catch {
      if (!response.ok) {
        throw new Error(
          `Server error (${response.status}): ${response.statusText || "Request failed"}`
        );
      }

      throw new Error("The server returned an invalid response.");
    }
  }

  if (!response.ok) {
    const message =
      typeof data.message === "string"
        ? data.message
        : `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return data as T;
}
