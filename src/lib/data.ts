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

export const services: Service[] = [
  {
    slug: "airport-transfers",
    title: "Airport Transfers",
    shortTitle: "Airport",
    description: "Effortless, timed transfers between airports, hotels, homes, and offices—planned around your flight, not left to chance.",
    image: "https://images.unsplash.com/photo-1556388158-158ea5ccacbd?auto=format&fit=crop&w=1400&q=85",
    benefits: ["Flight-aware scheduling", "Meet-and-greet available", "Fixed, transparent quotes"],
  },
  {
    slug: "executive-chauffeur",
    title: "Executive Chauffeur",
    shortTitle: "Chauffeur",
    description: "Private, discreet transportation for leaders and guests who expect every detail to be handled with precision.",
    image: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1400&q=85",
    benefits: ["Vetted professional chauffeurs", "Quiet, considered service", "On-demand or by arrangement"],
  },
  {
    slug: "corporate-mobility",
    title: "Corporate Mobility",
    shortTitle: "Corporate",
    description: "A dependable mobility partner for organisations moving teams, clients, and leadership across the country.",
    image: "https://images.unsplash.com/photo-1516738901171-8eb4fc13bd20?auto=format&fit=crop&w=1400&q=85",
    benefits: ["Centralised billing", "Dedicated support", "Flexible account solutions"],
  },
  {
    slug: "intercity-travel",
    title: "Intercity Travel",
    shortTitle: "Intercity",
    description: "Make the distance part of the experience with comfortable, carefully managed journeys between major destinations.",
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=85",
    benefits: ["Door-to-door comfort", "Planned rest stops", "Experienced long-distance drivers"],
  },
  {
    slug: "event-transportation",
    title: "Event Transportation",
    shortTitle: "Events",
    description: "Thoughtful logistics for conferences, private celebrations, launches, and occasions that need to run exactly on time.",
    image: "https://images.unsplash.com/photo-1474692295473-66ba4d54e0d3?auto=format&fit=crop&w=1400&q=85",
    benefits: ["Guest movement planning", "On-site coordination", "Scalable vehicle allocation"],
  },
  {
    slug: "group-transport",
    title: "Group Transport",
    shortTitle: "Groups",
    description: "Comfortable, coordinated travel for teams, families, and groups without compromising the quality of the journey.",
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=85",
    benefits: ["Executive vans and shuttles", "Single-point coordination", "Flexible group itineraries"],
  },
];

export const fleet: Vehicle[] = [
  {
    slug: "executive-sedan",
    name: "Executive Sedan",
    category: "For focused, individual travel",
    passengers: 3,
    luggage: 2,
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85",
    description: "An understated, impeccably maintained sedan for airport runs, executive meetings, and arrivals that matter.",
    features: ["Leather-appointed interior", "Climate control", "Complimentary bottled water", "Phone charging"],
  },
  {
    slug: "luxury-suv",
    name: "Luxury SUV",
    category: "Space with a composed presence",
    passengers: 5,
    luggage: 4,
    image: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=85",
    description: "A spacious premium SUV that brings comfort and confidence to family journeys, VIP movements, and longer distances.",
    features: ["Elevated seating", "Generous luggage space", "Quiet cabin", "All-weather capability"],
  },
  {
    slug: "premium-van",
    name: "Premium Van",
    category: "Effortless travel for small groups",
    passengers: 7,
    luggage: 6,
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1400&q=85",
    description: "A refined solution for families, visiting teams, and airport groups who value shared comfort and room to settle in.",
    features: ["Executive seating", "Sliding-door access", "Rear luggage compartment", "Group itinerary support"],
  },
  {
    slug: "executive-shuttle",
    name: "Executive Shuttle",
    category: "Coordinated movement at scale",
    passengers: 14,
    luggage: 10,
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=1400&q=85",
    description: "A professional, dependable shuttle for conferences, employee transportation, and the moments a group needs to move as one.",
    features: ["Up to 14 passengers", "Event-ready scheduling", "Comfortable high-back seating", "Coordinated dispatch"],
  },
];

export const locations = ["Lagos", "Abuja", "Ibadan", "Port Harcourt", "Benin", "Abeokuta", "Intercity"];

export const testimonials = [
  { quote: "Professional from booking to arrival. Everything felt effortless.", name: "Tomi Adeyemi", role: "Executive Assistant, Aster & Co.", location: "Lagos" },
  { quote: "The level of coordination for our team movement was exceptional.", name: "Dayo Ogunleye", role: "Operations Director, Arcwell", location: "Abuja" },
  { quote: "Quiet, punctual and considered. Exactly the service we needed.", name: "Efe Okoro", role: "Private Client", location: "Port Harcourt" },
];

export const contact = {
  phone: "+234 809 000 2400",
  phoneHref: "tel:+2348090002400",
  email: "journeys@northline.ng",
  emailHref: "mailto:journeys@northline.ng",
  address: "12 Admiralty Way, Lekki Phase 1, Lagos",
};
