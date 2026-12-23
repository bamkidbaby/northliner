import { assignTrip } from "@/app/admin/actions";
import { createSessionClient } from "@/lib/supabase-server";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function AssignPanel({ bookingId, vehicleName }: { bookingId: string; vehicleName: string }) {
  const supabase = await createSessionClient();
  const [drivers, fleet, current] = await Promise.all([
    supabase.from("drivers").select("id, full_name").eq("active", true).order("full_name"),
    supabase.from("fleet").select("id, name").order("sort_order"),
    supabase
      .from("assignments")
      .select("driver_id, vehicle_id, starts_at, ends_at")
      .eq("booking_id", bookingId)
      .is("released_at", null)
      .maybeSingle(),
  ]);

  // assignments.vehicle_id is a uuid, so only uuid fleet ids can be saved.
  const vehicles = (fleet.data ?? []).filter((v) => UUID.test(String(v.id)));
  const now = current.data;
  const hours = now ? Math.round((Date.parse(now.ends_at) - Date.parse(now.starts_at)) / 36e5) : 2;
  const vehicleId = now?.vehicle_id ?? vehicles.find((v) => v.name === vehicleName)?.id ?? "";

  return (
    <section className="border border-zinc-200 p-6">
      <h2 className="display-text text-xl">{now ? "Reassign trip" : "Assign trip"}</h2>
      {drivers.error || current.error ? (
        <p role="alert" className="mt-3 text-sm text-red-700">Drivers couldn’t load. Refresh to try again.</p>
      ) : !drivers.data.length ? (
        <p className="mt-3 text-sm">No active drivers yet.</p>
      ) : (
        <form action={assignTrip.bind(null, bookingId)} className="mt-2 space-y-4">
          <label className="block text-sm">
            Driver
            <select name="driver_id" required defaultValue={now?.driver_id ?? ""} className="contact-input">
              <option value="" disabled>Choose a driver</option>
              {drivers.data.map((d) => <option key={d.id} value={d.id}>{d.full_name}</option>)}
            </select>
          </label>
          {vehicles.length ? (
            <label className="block text-sm">
              Vehicle
              <select name="vehicle_id" required defaultValue={vehicleId} className="contact-input">
                <option value="" disabled>Choose a vehicle</option>
                {vehicles.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            </label>
          ) : (
            <p className="text-sm text-amber-700">Vehicles can’t be assigned yet, so only the driver will be saved.</p>
          )}
          <label className="block text-sm">
            Block out (hours from pickup)
            <input name="hours" type="number" min={1} max={24} defaultValue={hours} required className="contact-input" />
          </label>
          <button className="w-full bg-black p-3 text-sm font-semibold text-white">
            {now ? "Save reassignment" : "Assign driver"}
          </button>
        </form>
      )}
    </section>
  );
}
