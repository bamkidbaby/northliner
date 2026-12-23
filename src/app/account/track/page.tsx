import { TrackForm } from "@/app/track/TrackForm";

export default function Track() {
  return (
    <div className="max-w-md">
      <h1 className="display-text text-4xl">Track a journey</h1>
      <TrackForm />
    </div>
  );
}
