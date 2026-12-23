import HealthStatus from '../components/HealthStatus';

export default function HomePage() {
  return (
    <section className="space-y-4">
      <h1 className="text-4xl font-bold tracking-tight">Book seats. Never double-booked.</h1>
      <p className="max-w-xl text-slate-600">
        SeatLock guarantees that two people can never buy the same seat, even when they click at
        the same moment.
      </p>
      <HealthStatus />
    </section>
  );
}
