import { NotFoundCard } from "@/components/layout/not-found-card";

/** A record or page inside the app that does not exist: the card, inside the app's frame. */
export default function NotFound() {
  return (
    <div className="flex flex-1 items-center py-10">
      <NotFoundCard />
    </div>
  );
}
