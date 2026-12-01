import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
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
    q: 'Dentista pode fazer harmonização facial?',
    a: `Sim. A harmonização orofacial é reconhecida pelo Conselho Federal de Odontologia como área de atuação do cirurgião-dentista, que conhece em detalhe a anatomia da face, dos músculos e da região da boca. Por isso, o procedimento é feito com planejamento e segurança.`,
  },
  {
    q: 'Qual a diferença entre botox e preenchimento?',
    a: `A toxina botulínica (botox) relaxa a musculatura que forma as linhas de expressão, como as da testa e ao redor dos olhos. Já o preenchimento, geralmente com ácido hialurônico, devolve volume e contorno, como nos lábios. São indicações diferentes e, em alguns casos, complementares. ${individual}`,
  },
  {
    q: 'Quais os cuidados depois?',
    a: `Após cada procedimento, você recebe orientações claras para os primeiros dias e conta com acompanhamento para tirar dúvidas e avaliar a evolução.`,
  },
  {
    q: 'Onde fica o consultório?',
    a: `O consultório fica em Alcântara, São Gonçalo/RJ: Rua Yolanda Saad Abuzaid, 105, Galeria Top Center, sala 409. Recebo pacientes de São Gonçalo e de toda a região.`,
  },
  {
    q: 'Como agendar uma avaliação de harmonização facial?',
    a: `É só me chamar no WhatsApp pelo (21) 98183-4533. Combinamos o melhor dia e horário para a sua avaliação.`,
  },
]

/** Dados estruturados das perguntas (o Google lê e pode exibir nas buscas). */
const faqJsonLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: perguntas.map((p) => ({
    '@type': 'Question',
    name: p.q,
    acceptedAnswer: { '@type': 'Answer', text: p.a },
  })),
})

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-title" className="section relative isolate">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
      <StarField tom="claro" />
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
