import { Footer } from '@/components/footer';
import { Gallery } from '@/components/gallery';
import {Header} from '@/components/header';
import { Main } from '@/components/main';

export default function Home() {
  return (
    <>
      <Header />
      <main className="w-full bg-zinc-950">
        <Main />
        
      </main>
      <Footer />
    </>
  );
}
