// @/api/eventSeats.ts
import { EventSeat } from "@/types/EventSeat";
import { apiFetch } from "../../utils/api";

export const fetchEventSeatsByEventId = async (
  eventId: string
): Promise<EventSeat[]> => {
  try {
    const json = await apiFetch<{ data: EventSeat[] }>(
      `/api/event-seats/event/${eventId}`,
      {
        cache: "no-store",
      }
    );
    return json.data || [];
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy danh sách EventSeat:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const createEventSeatsBulk = async (
  eventId: string,
  seatIds: string[],
  token?: string
) => {
  return apiFetch("/api/event-seats/bulk", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ eventId, seatIds }),
  });
};
