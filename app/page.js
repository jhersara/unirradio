import HeroCarousel from '@/components/sections/HeroCarousel'
import EmisorasAliadas from '@/components/sections/EmisorasAliadas'
import ProgramasCarousel from '@/components/sections/ProgramasCarousel'
import Top5 from '@/components/sections/Top5'
import Footer from '@/components/layout/Footer'

export default function Home() {
  return (
    <>
      <main>
        <HeroCarousel />
        <EmisorasAliadas />
        <ProgramasCarousel />
        <Top5 />
      </main>
      <Footer />
    </>
  )
}
