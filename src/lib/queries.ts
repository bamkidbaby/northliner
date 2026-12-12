import { supabase } from "@/lib/supabase";
import type { Service, Vehicle } from "@/lib/data";

export type Testimonial = {
  quote: string;
  name: string;
  role: string;
  location: string;
};

export type Contact = {
  phone: string;
  phoneHref: string;
  email: string;
  emailHref: string;
  address: string;
};

const SERVICE_COLUMNS =
  "slug, title, shortTitle:short_title, description, image, benefits";
const VEHICLE_COLUMNS =
  "slug, name, category, passengers, luggage, image, description, features";

export async function getServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from("services")
    .select(SERVICE_COLUMNS)
    .order("sort_order")
    .overrideTypes<Service[], { merge: false }>();
  if (error) throw new Error(`Could not load services: ${error.message}`);
  return data;
}

export async function getService(slug: string): Promise<Service | null> {
  const { data, error } = await supabase
    .from("services")
    .select(SERVICE_COLUMNS)
    .eq("slug", slug)
    .maybeSingle()
    .overrideTypes<Service, { merge: false }>();
  if (error)
    throw new Error(`Could not load service "${slug}": ${error.message}`);
  return data;
}

export async function getFleet(): Promise<Vehicle[]> {
  const { data, error } = await supabase
    .from("fleet")
    .select(VEHICLE_COLUMNS)
    .order("sort_order")
    .overrideTypes<Vehicle[], { merge: false }>();
  if (error) throw new Error(`Could not load fleet: ${error.message}`);
  return data;
}

export async function getVehicle(slug: string): Promise<Vehicle | null> {
  const { data, error } = await supabase
    .from("fleet")
    .select(VEHICLE_COLUMNS)
    .eq("slug", slug)
    .maybeSingle()
    .overrideTypes<Vehicle, { merge: false }>();
  if (error)
    throw new Error(`Could not load vehicle "${slug}": ${error.message}`);
  return data;
}

export async function getLocations(): Promise<string[]> {
  const { data, error } = await supabase
    .from("locations")
    .select("name")
    .order("sort_order");
  if (error) throw new Error(`Could not load locations: ${error.message}`);
  return data.map((row) => String(row.name));
}

export async function getTestimonials(): Promise<Testimonial[]> {
  const { data, error } = await supabase
    .from("testimonials")
    .select("quote, name, role, location")
    .order("sort_order")
    .overrideTypes<Testimonial[], { merge: false }>();
  if (error) throw new Error(`Could not load testimonials: ${error.message}`);
  return data;
}

export async function getContact(): Promise<Contact> {
  const { data, error } = await supabase
    .from("contact")
    .select("phone, phoneHref:phone_href, email, emailHref:email_href, address")
    .single()
    .overrideTypes<Contact, { merge: false }>();
  if (error)
    throw new Error(`Could not load contact details: ${error.message}`);
  if (!data) throw new Error("Supabase returned no contact row");
  return data;
}
