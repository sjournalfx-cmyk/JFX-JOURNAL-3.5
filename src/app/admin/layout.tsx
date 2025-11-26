
import { FirebaseClientProvider } from '@/firebase/client-provider';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <div className="min-h-screen bg-background text-foreground">
        <FirebaseClientProvider>
            <main className="p-8">{children}</main>
        </FirebaseClientProvider>
      </div>
  );
}
