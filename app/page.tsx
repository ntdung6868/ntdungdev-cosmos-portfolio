import type { Metadata } from "next";
import { DeckMount } from "@/components/deck/DeckMount";
import { ScrollProvider } from "@/components/layout/ScrollProvider";
import { ScrollTracker } from "@/components/layout/ScrollTracker";
import { Hero } from "@/components/modules/Hero";
import { Marquee } from "@/components/ui/Marquee";
import { About } from "@/components/modules/About";
import { Work } from "@/components/modules/Work";
import { Stack } from "@/components/modules/Stack";
import { Logs } from "@/components/modules/Logs";
import { Contact } from "@/components/modules/Contact";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function Page() {
  return (
    <ScrollProvider>
      <DeckMount />
      <ScrollTracker />
      <main className="relative z-10">
        <Hero />
        <Marquee />
        <About />
        {/* Work and Logs are async server components */}
        <Work />
        <Stack />
        <Logs />
        <Contact />
      </main>
    </ScrollProvider>
  );
}
