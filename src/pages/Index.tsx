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

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main>
        <Hero />
        <DailyVerse />
        <About />
        <Schedule />
        <MediaSection />
        <Ministries />
        <Gallery />
        <PrayerRequest />
        <Location />
        <Contact />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
};

export default Index;
