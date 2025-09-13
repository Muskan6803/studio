import { AptOrdersLogo } from '@/components/logo';
import { OrdersTable } from '@/components/orders-table';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-16 items-center">
          <div className="mr-4 flex items-center">
            <AptOrdersLogo className="h-8 w-8 mr-3 text-primary" />
            <span className="font-bold text-lg">AptOrders</span>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container py-10">
          <OrdersTable />
        </div>
      </main>
      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row">
          <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
            Built for Aptivio Interview Assignment.
          </p>
        </div>
      </footer>
    </div>
  );
}
