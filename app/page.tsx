import MarketsList from '@/components/markets/MarketsList';

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-white dark:bg-background sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-foreground">Prophet Markets</h1>
            <nav className="flex items-center gap-6">
              <a href="#" className="text-sm font-medium text-muted hover:text-foreground transition-colors">
                Markets
              </a>
              <a href="#" className="text-sm font-medium text-muted hover:text-foreground transition-colors">
                Portfolio
              </a>
              <a href="#" className="text-sm font-medium text-muted hover:text-foreground transition-colors">
                Leaderboard
              </a>
            </nav>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        <MarketsList />
      </main>
    </div>
  );
}
