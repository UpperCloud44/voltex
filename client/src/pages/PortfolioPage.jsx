import PageHero from '../components/ui/PageHero.jsx';
import ProjectsGallery from '../components/home/ProjectsGallery.jsx';
import CtaBand from '../components/ui/CtaBand.jsx';

export default function PortfolioPage() {
  return (
    <>
      <PageHero eyebrow="Портфолио" title="Последние проекты">
        Выбранные завершённые работы для домов и компаний. Откройте любой проект, чтобы увидеть фото и детали.
      </PageHero>
      <ProjectsGallery showAllLink={false} />
      <CtaBand />
    </>
  );
}
