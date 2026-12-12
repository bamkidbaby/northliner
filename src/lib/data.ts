export type Service = {
  slug: string;
  title: string;
  shortTitle: string;
  description: string;
  image: string;
  benefits: string[];
};

export type Vehicle = {
  slug: string;
  name: string;
  category: string;
  passengers: number;
  luggage: number;
  image: string;
  description: string;
  features: string[];
};

export const navigation = [
  { label: "Services", href: "/services" },
  { label: "Fleet", href: "/fleet" },
  { label: "Corporate", href: "/corporate" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];
