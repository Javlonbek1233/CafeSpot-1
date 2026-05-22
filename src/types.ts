export interface CoffeeItem {
  id: string;
  name: string;
  price: string;
  description: string;
  type: 'espresso' | 'filter' | 'signature';
  notes: string[];
}

export interface WorkspaceRating {
  wifi: number; // 1-5 stars
  outlets: number; // 1-5 stars
  seating: number; // 1-5 stars
  noise: number; // 1-5 stars (higher is quieter / more study-friendly)
}

export interface Review {
  id: string;
  author: string;
  rating: number; // 1-5
  text: string;
  date: string;
  workspaceRating?: WorkspaceRating;
}

export interface Cafe {
  id: string;
  name: string;
  description: string;
  tagline: string;
  address: string;
  type: 'specialty' | 'cozy' | 'classic' | 'modern';
  openingHours: string;
  phone: string;
  website: string;
  lat: number; // 0-100 coordinate for custom district map
  lng: number; // 0-100 coordinate for custom district map
  wifiSpeed: number; // Mbps
  overallWorkspaceScore: number; // calculated 1-5
  workspaceRating: WorkspaceRating;
  menu: CoffeeItem[];
  reviews: Review[];
  rating: number; // overall calculated rating
  specialties: string[];
  bannerGradient: string; // Tailwind gradient background
  accentColor: string; // Tailwind text color
  soundProfile: string; // "mellow-beats" | "vinyl" | "espresso-bar" | "rainy-study"
}

export interface UserPreferences {
  roastPref: 'light' | 'medium' | 'dark';
  sweetPref: 'none' | 'light' | 'sweet';
  prepMethod: 'espresso' | 'filter' | 'coldbrew';
  tasteNotes: string[];
}
