export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  images: { url: string }[];
  price: number;
  stock?: number;
  releaseDate?: Date;
  detail?: {
    format?: string;
    version?: number;
    material?: string;
    trackList?: string[];
    components?: string[];
    spotifyEmbed?: string;
    youtubeVideo?: string;
  };
  artist?: string;
  category?: string;
  status?: string;
  published?: boolean;
}
