// @/api/events.ts
import { Event } from "@/types/Event";
import { apiFetch } from "../../utils/api";

export interface EventFilters {
  eventType?: string | null;
  city?: string | null;
  timeFrom?: string | null;
  timeTo?: string | null;
}

export const fetchEvents = async (
  filters: EventFilters = {}
): Promise<Event[]> => {
  const { eventType, city, timeFrom, timeTo } = filters;

  const urlSearchParams = new URLSearchParams();

  if (eventType) urlSearchParams.append("eventType", eventType);
  if (city) urlSearchParams.append("city", city);
  if (timeFrom) urlSearchParams.append("timeFrom", timeFrom);
  if (timeTo) urlSearchParams.append("timeTo", timeTo);

  const endpoint = urlSearchParams.toString()
    ? `/api/events/filter?${urlSearchParams.toString()}`
    : "/api/events";

  try {
    const json = await apiFetch<{ data: Event[] }>(endpoint, {
      cache: "no-store",
    });

    return json.data || [];
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy danh sách sự kiện:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getEventBySlug = async (slug: string): Promise<Event> => {
  try {
    const json = await apiFetch<{ data: Event }>(`/api/events/slug/${slug}`, {
      cache: "no-store",
    });

    if (json.data) {
      return json.data;
    } else {
      throw new Error("Không tìm thấy sự kiện");
    }
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy chi tiết sự kiện:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getEventById = async (id: string): Promise<Event> => {
  try {
    const json = await apiFetch<{ data: Event }>(`/api/events/${id}`, {
      cache: "no-store",
    });

    if (json.data) {
      return json.data;
    } else {
      throw new Error("Không tìm thấy sự kiện");
    }
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy chi tiết sự kiện:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const createEvent = async (
  eventData: Partial<Event>,
  token: string
): Promise<Event> => {
  try {
    const json = await apiFetch<{ data: Event }>("/api/events", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(eventData),
    });
    return json.data;
  } catch (error: any) {
    console.error("Lỗi khi tạo sự kiện:", error.message);
    throw new Error(error.message || "Tạo sự kiện thất bại");
  }
};

export const updateEvent = async (
  id: string,
  eventData: Partial<Event>,
  token: string
): Promise<Event> => {
  try {
    const json = await apiFetch<{ data: Event }>(`/api/events/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(eventData),
    });
    return json.data;
  } catch (error: any) {
    console.error("Lỗi khi cập nhật sự kiện:", error.message);
    throw new Error(error.message || "Cập nhật sự kiện thất bại");
  }
};

export const deleteEvent = async (id: string, token: string): Promise<void> => {
  try {
    await apiFetch(`/api/events/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  } catch (error: any) {
    console.error("Lỗi khi xóa sự kiện:", error.message);
    throw new Error(error.message || "Xóa sự kiện thất bại");
  }
};
