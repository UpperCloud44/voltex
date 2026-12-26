import Hero from '../components/home/Hero.jsx';
import ServicesRow from '../components/home/ServicesRow.jsx';
import DeviceShowcase from '../components/home/DeviceShowcase.jsx';
import EmergencyBanner from '../components/home/EmergencyBanner.jsx';
import ProjectsGallery from '../components/home/ProjectsGallery.jsx';
import HowWeWork from '../components/home/HowWeWork.jsx';
import AboutTeaser from '../components/home/AboutTeaser.jsx';
import ReviewsPreview from '../components/home/ReviewsPreview.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="mx-auto max-w-7xl px-5 lg:px-8"><div className="divider" /></div>
      <ServicesRow />
      <DeviceShowcase />
      <EmergencyBanner />
      <ProjectsGallery />
      <HowWeWork />
      <AboutTeaser />
      <ReviewsPreview />
      <CtaBand />
    </>
  );
}
