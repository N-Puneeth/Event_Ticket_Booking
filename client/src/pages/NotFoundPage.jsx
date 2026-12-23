import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-semibold">Page not found</h1>
      <Link to="/" className="text-indigo-600 underline">
        Back to home
      </Link>
    </section>
  );
}
