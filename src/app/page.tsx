import { FoodFinder } from "@/components/food-finder";
import { Camera, UtensilsCrossed } from "lucide-react";
import { UserNav } from "@/components/auth/user-nav";

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <UtensilsCrossed className="h-7 w-7 text-accent" />
              <Camera className="h-4 w-4 absolute -bottom-1 -right-1 text-primary bg-background rounded-full p-0.5" />
            </div>
            <h1 className="text-xl md:text-2xl font-headline font-bold text-foreground">
              Foodie FotoFind
            </h1>
          </div>
          <UserNav />
        </div>
      </header>

      <main className="flex-1">
        <FoodFinder />
      </main>

      <footer className="py-6 md:px-6 md:py-8 border-t border-border">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          <p>
            Powered by GenAI. &copy; {new Date().getFullYear()} Foodie FotoFind.
            All Rights Reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
