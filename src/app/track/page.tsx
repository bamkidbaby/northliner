import { TrackForm } from "./TrackForm";

export const metadata = { title: "Track your booking" };

export default function TrackPage() {
  return (
    <div className="mx-auto w-full max-w-md px-5 pb-20 pt-32">
      <h1 className="display-text text-4xl">Track your booking</h1>
      <TrackForm />
    </div>
  );
}
