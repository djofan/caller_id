export interface PhoneData {
  status: string;
  eyecon?: string;
  callapp?: {
    name?: string;
    websites?: { websiteUrl: string }[];
    addresses?: { type: number; street: string }[];
    photoUrl?: string;
    categories?: { name: string }[];
    avgRating?: number;
    priceRange?: number;
    description?: string;
    openingHours?: Record<string, string[]>;
  };
}
