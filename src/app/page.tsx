import { DocumentEditor } from "@/components/document-editor";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <h1 className="text-2xl font-bold font-headline text-primary">
            Document Agent
          </h1>
        </div>
      </header>
      <main className="flex-1 w-full container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <DocumentEditor />
      </main>
      <footer className="py-6">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>Powered by AI. Built for focus.</p>
        </div>
      </footer>
    </div>
  );
}
