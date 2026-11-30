import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Divider } from '@/components/Divider'
import { StarField } from '@/components/StarField'
import { Eyebrow } from '@/components/Eyebrow'
import { Reveal } from '@/components/Reveal'

const individual = 'Cada caso é avaliado individualmente na consulta.'

const perguntas = [
  {
    q: 'Como funciona a primeira avaliação?',
    a: `É uma conversa para entender o que você deseja, conhecer seu histórico de saúde e analisar o seu rosto com calma. A partir disso, eu explico o que é indicado para você e esclareço todas as dúvidas antes de qualquer decisão.`,
  },
  {
    q: 'O resultado fica natural?',
    a: `A naturalidade é o ponto de partida do meu planejamento. A ideia é realçar os seus traços respeitando as proporções do seu rosto, sem exageros. ${individual}`,
  },
  {
    q: 'O procedimento dói?',
    a: `A sensibilidade varia de pessoa para pessoa. Utilizamos recursos para deixar o momento o mais confortável possível, e você recebe orientação sobre cada etapa antes de começarmos. ${individual}`,
  },
  {
    q: 'Quanto tempo dura?',
    a: `A duração depende do procedimento, do produto utilizado e de características individuais, como metabolismo e estilo de vida. Na consulta, eu explico o que esperar no seu caso.`,
  },
  {
    q: 'Posso fazer mais de um procedimento?',
    a: `Em muitos casos, sim. O planejamento define o que faz sentido, em que ordem e com qual intervalo, sempre pensando no equilíbrio do rosto como um todo. ${individual}`,
  },
  {
    q: 'Quais os cuidados depois?',
    a: `Após cada procedimento, você recebe orientações claras para os primeiros dias e conta com acompanhamento para tirar dúvidas e avaliar a evolução.`,
  },
]

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section relative isolate">
      <StarField tom="claro" />
      <div className="container-site">
        <Divider className="mx-auto mb-16 max-w-md" />
      </div>
      <div className="container-site grid grid-cols-1 gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <Reveal>
          <Eyebrow>Perguntas frequentes</Eyebrow>
          <h2 id="faq-title" className="h2 mt-5">
            Dúvidas <em>comuns</em>, respostas com calma
          </h2>
          <p className="mt-5 max-w-sm text-apoio">
            Não encontrou o que procurava? Fale comigo pelo WhatsApp, vou adorar responder.
          </p>
        </Reveal>
        <Reveal delay={0.08}>
          <Accordion type="single" collapsible className="border-t border-taupe/50">
            {perguntas.map((p, i) => (
              <AccordionItem key={p.q} value={`item-${i}`}>
                <AccordionTrigger>{p.q}</AccordionTrigger>
                <AccordionContent>{p.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </Reveal>
      </div>
    </section>
  )
}
