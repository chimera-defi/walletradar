import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, FileQuestion } from 'lucide-react';

const notFoundDescription = 'The page you requested could not be found.';

export const metadata: Metadata = {
  title: 'Page Not Found',
  description: notFoundDescription,
  openGraph: {
    title: 'Page Not Found',
    description: notFoundDescription,
  },
  twitter: {
    title: 'Page Not Found',
    description: notFoundDescription,
  },
  robots: { index: false },
  alternates: { canonical: null },
};

export default function NotFound() {
  return (
    <div className="container mx-auto px-4 py-24">
      <div className="max-w-md mx-auto text-center">
        <FileQuestion className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4">Page Not Found</h1>
        <p className="text-muted-foreground mb-8">
          The document you&apos;re looking for doesn&apos;t exist or may have been moved.
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-6 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
