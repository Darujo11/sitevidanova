import Header from "@/components/Header";
import Hero from "@/components/Hero";
import DailyVerse from "@/components/DailyVerse";
import About from "@/components/About";
import Schedule from "@/components/Schedule";

import Ministries from "@/components/Ministries";
import Gallery from "@/components/Gallery";
import PrayerRequest from "@/components/PrayerRequest";
import Location from "@/components/Location";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import SectionDivider from "@/components/SectionDivider";
import CustomSection from "@/components/CustomSection";
import { usePublishedSections, type SectionPlacement } from "@/lib/customSections";

const Index = () => {
  const sections = usePublishedSections();
  // Dobras criadas no painel (Seções), na posição escolhida para cada uma.
  const after = (placement: SectionPlacement) =>
    sections
      .filter((s) => s.placement === placement)
      .map((s) => <CustomSection key={s.id} section={s} />);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        {after("hero")}
        <DailyVerse />
        <SectionDivider variant="ornament" />
        <About />
        {after("about")}
        <SectionDivider variant="simple" />
        <Schedule />
        {after("schedule")}
        <SectionDivider variant="ornament" />
        <Ministries />
        {after("ministries")}
        <SectionDivider variant="ornament" />
        <Gallery />
        {after("gallery")}
        <SectionDivider variant="dove" />
        <PrayerRequest />
        {after("prayer")}
        <SectionDivider variant="cross" />
        <Location />
        {after("location")}
        <SectionDivider variant="simple" />
        <Contact />
        {after("contact")}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
