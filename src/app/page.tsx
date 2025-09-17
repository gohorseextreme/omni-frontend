// import { Faq1 } from "@/components/Faq1";
// import { Feature108 } from "@/components/Feature108";
// import { Feature43 } from "@/components/Feature43";
import { Footer } from "@/components/layout/footer";
// import { Hero3 } from "@/components/Hero";
// import { Hero7 } from "@/components/hero7";
// import { Hero45 } from "@/components/Hero02";
// import { Navbar1 } from "@/components/NavBar";
// import { Pricing2 } from "@/components/Pricing2";
// import { Stats8 } from "@/components/Stats8";
// import { Cta11 } from "@/components/Cta11";
// import { Shield, Clock, Users } from "lucide-react";

import { HeroSection } from "@/components/layout/hero";
import { Navbar } from "@/components/layout/header";
import { BenefitsSection } from "@/components/layout/benefits";
import { FeaturesSection } from "@/components/layout/features";
import { ServicesSection } from "@/components/layout/services";
// import { TestimonialSection } from "@/components/layout/testimonial";
import { TeamSection } from "@/components/layout/team";
import { CommunitySection } from "@/components/layout/community";
import { PricingSection } from "@/components/layout/pricing";
import { ContactSection } from "@/components/layout/contact";
import { FAQSection } from "@/components/layout/faq";

export default function Home() {
  return (
    // <div className="min-h-screen">
    //   <Navbar1 />
    //   {/* <Hero3 /> */}
    //   <Hero7 />
    //   <Stats8 />
    //   <Feature108 />
    //   <Feature43 />
    //   <Cta11
    //     heading="Não Deixe Seus Concorrentes Te Passarem Para Trás"
    //     description="Otimize seu atendimento e impulsione suas vendas com nossa IA. Experimente grátis agora e perceba a diferença em apenas 30 dias."
    //   />
    //   <Pricing2 />
    //   <section className="py-16 px-4 bg-muted/20">
    //     <div className="max-w-6xl mx-auto">
    //       <h2 className="text-3xl font-bold text-center mb-12">
    //         Tudo Que Você Precisa Para{" "}
    //         <span className="text-transparent bg-gradient-to-r from-[#E97939] to-[#8A39DB] bg-clip-text">
    //           Dominar Seu Mercado
    //         </span>
    //       </h2>
    //       <div className="mt-16 text-center max-w-5xl mx-auto">
    //         <div className="grid md:grid-cols-3 gap-8">
    //           <div className="p-6 bg-green-50 rounded-2xl border border-green-200 hover:shadow-lg transition-all duration-300">
    //             <Shield className="w-12 h-12 text-green-600 mx-auto mb-4" />
    //             <div className="font-bold text-xl text-green-800 mb-2">
    //               30 Dias Grátis
    //             </div>
    //             <div className="text-green-600">Teste sem compromisso</div>
    //           </div>
    //           <div className="p-6 bg-blue-50 rounded-2xl border border-blue-200 hover:shadow-lg transition-all duration-300">
    //             <Clock className="w-12 h-12 text-blue-600 mx-auto mb-4" />
    //             <div className="font-bold text-xl text-blue-800 mb-2">
    //               Setup em 24h
    //             </div>
    //             <div className="text-blue-600">Comece a vender amanhã</div>
    //           </div>
    //           <div className="p-6 bg-purple-50 rounded-2xl border border-purple-200 hover:shadow-lg transition-all duration-300">
    //             <Users className="w-12 h-12 text-purple-600 mx-auto mb-4" />
    //             <div className="font-bold text-xl text-purple-800 mb-2">
    //               Suporte VIP
    //             </div>
    //             <div className="text-purple-600">Ajuda quando precisar</div>
    //           </div>
    //         </div>
    //       </div>
    //     </div>
    //   </section>
    //   <Faq1 />
    //   <Footer2 />
    // </div>
    <>
      <Navbar />
      <HeroSection />
      <BenefitsSection />
      <FeaturesSection />
      <ServicesSection />
      {/* <TestimonialSection /> */}
      <TeamSection />
      <CommunitySection />
      <PricingSection />
      <ContactSection />
      <FAQSection />
      <Footer />
      {/* <SponsorsSection />
      <BenefitsSection />
      <FeaturesSection />
      <ServicesSection />
      <TestimonialSection />
      <TeamSection />
      <CommunitySection />
      <PricingSection />
      <ContactSection />
      <FAQSection />
      <FooterSection /> */}
    </>
  );
}
