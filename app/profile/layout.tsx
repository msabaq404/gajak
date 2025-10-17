// app/profile/layout.tsx
import Link from 'next/link';

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container mx-auto px-8 py-12">
        <main className="">
          {children}
        </main>
    </div>
  );
}
