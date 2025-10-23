import { Event } from "@/types/Event";

const API_URL = "http://localhost:8000/api/events";

export async function fetchEvents(): Promise<Event[]> {
  try {
    const res = await fetch(API_URL, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      throw new Error("Failed to fetch events");
    }

    const data = await res.json();
    return data.data as Event[];
  } catch (error) {
    console.error("Error fetching events:", error);
    return [];
  }
}
