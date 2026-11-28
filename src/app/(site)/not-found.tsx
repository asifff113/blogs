import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-site py-24 text-center">
      <p className="font-heading text-7xl font-semibold text-primary">404</p>
      <h1 className="mt-4 text-2xl font-semibold">This page could not be found</h1>
      <p className="mt-2 text-muted">It may have been moved or unpublished.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn btn-primary">Go home</Link>
        <Link href="/blog" className="btn btn-outline">Browse the blog</Link>
      </div>
    </div>
  );
}
