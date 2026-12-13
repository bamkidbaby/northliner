export type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "number" | "list" | "image";
  min?: number;
  max?: number;
};

type Section = {
  label: string;
  singular: string;
  key: "slug" | "id";
  titleField: string;
  fields: Field[];
};

const order: Field = { name: "sort_order", label: "Display order", type: "number", min: 0, max: 9999 };
const image: Field = { name: "image", label: "Image URL (images.unsplash.com)", type: "image" };
const description: Field = { name: "description", label: "Description", type: "textarea" };

export const SECTIONS: Record<string, Section> = {
  fleet: {
    label: "Fleet", singular: "vehicle", key: "slug", titleField: "name",
    fields: [
      { name: "name", label: "Name", type: "text" },
      { name: "category", label: "Category", type: "text" },
      { name: "passengers", label: "Passengers", type: "number", min: 1, max: 14 },
      { name: "luggage", label: "Luggage", type: "number", min: 0, max: 50 },
      image,
      description,
      { name: "features", label: "Features (one per line)", type: "list" },
      order,
    ],
  },
  services: {
    label: "Services", singular: "service", key: "slug", titleField: "title",
    fields: [
      { name: "title", label: "Title", type: "text" },
      { name: "short_title", label: "Short title", type: "text" },
      image,
      description,
      { name: "benefits", label: "Benefits (one per line)", type: "list" },
      order,
    ],
  },
  testimonials: {
    label: "Testimonials", singular: "testimonial", key: "id", titleField: "name",
    fields: [
      { name: "quote", label: "Quote", type: "textarea" },
      { name: "name", label: "Client name", type: "text" },
      { name: "role", label: "Role", type: "text" },
      { name: "location", label: "Location", type: "text" },
      order,
    ],
  },
};
