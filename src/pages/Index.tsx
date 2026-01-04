import Header from "@/components/Header";
import Hero from "@/components/Hero";
import DailyVerse from "@/components/DailyVerse";
import About from "@/components/About";
import Schedule from "@/components/Schedule";
import MediaSection from "@/components/MediaSection";
import Ministries from "@/components/Ministries";
import Gallery from "@/components/Gallery";
import PrayerRequest from "@/components/PrayerRequest";
import Location from "@/components/Location";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import SectionDivider from "@/components/SectionDivider";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <DailyVerse />
        <SectionDivider variant="ornament" />
        <About />
        <SectionDivider variant="simple" />
        <Schedule />
        <SectionDivider variant="ornament" />
        <MediaSection />
        <SectionDivider variant="simple" />
        <Ministries />
        <SectionDivider variant="ornament" />
        <Gallery />
        <SectionDivider variant="dove" />
        <PrayerRequest />
        <SectionDivider variant="cross" />
        <Location />
        <SectionDivider variant="simple" />
        <Contact />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
