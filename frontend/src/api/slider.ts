import { Slider } from "../types/Slider";

export async function fetchSliders(): Promise<Slider[]> {
  const res = await fetch("http://localhost:8000/api/sliders", {
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error("Failed to fetch sliders");
  }

  const json = await res.json();
  return json.data.map((item: any, index: number) => ({
    id: index,
    title: item.title,
    slug: item.slug,
    description: item.description,
    image: item.image,
  }));
}
