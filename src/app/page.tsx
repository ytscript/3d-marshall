import HeadphoneSequence from "@/components/HeadphoneSequence";
import Nav from "@/components/Nav";
import RevealObserver from "@/components/RevealObserver";
import Frame from "@/components/Frame";
import { Features, Footer, HowItWasBuilt, Specs } from "@/components/Sections";
import SmoothScroll from "@/components/SmoothScroll";

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Frame />
      <Nav />
      <main>
        <HeadphoneSequence />
        <Features />
        <Specs />
        <HowItWasBuilt />
      </main>
      <Footer />
      <RevealObserver />
    </>
  );
}
