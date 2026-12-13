import TrackOrderForm from "./TrackOrderForm";

export default async function TrackOrderPage({ searchParams }) {
  const query = await searchParams;
  const trackingId =
    typeof query?.trackingId === "string" ? query.trackingId : "";

  return <TrackOrderForm initialTrackingId={trackingId} />;
}
