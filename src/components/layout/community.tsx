import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const CommunitySection = () => {
  return (
    <section id="community" className="p-12">
      <hr className="border-primary" />
      <div className="p-20 sm:p-20">
        <div className="mx-auto">
          <Card className="bg-background border-none shadow-none text-center flex flex-col items-center justify-center">
            <CardHeader>
              <CardTitle className="text-4xl md:text-5xl font-bold flex flex-col items-center">
                <div>
                  Junte-se a Nossa
                  <span className="text-transparent pl-2 bg-gradient-to-r from-[#D247BF] to-primary bg-clip-text">
                    Comunidade
                  </span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="lg:w-[80%] text-xl text-muted-foreground">
              Junte-se à nossa comunidade vibrante no WhatsApp! Conecte-se,
              compartilhe e cresça com outros empresários. Clique para
              mergulhar! 🚀
            </CardContent>

            <CardFooter>
              <Button asChild>
                <a href="https://chat.whatsapp.com/J7O8VY9FCatJi5h79tuuDO" target="_blank">
                  Entrar no WhatsApp
                </a>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
      <hr className="border-primary" />
    </section>
  );
};
