# Liquid Glass UI

Biblioteca salva pelo Wesley para usar em projetos futuros.

- Documentação: https://liquidglass.onemorethink.dev/docs (cada página também existe em `.md`, ex.: `/docs/button.md`)
- Código: https://github.com/bilalgursen/liquid-glass (licença MIT, pode copiar e usar em projetos de clientes)
- Versão de referência: commit `eb79ea775ff7f099145a2731c4468dc756337fbf` (16/12/2026)

## O que é

Componentes React com efeito de vidro líquido (estilo Apple), desenhados em WebGL2: o vidro dobra o que está atrás, tem física de mola e "derrete" quando dois botões se aproximam. Não é pacote npm: os arquivos são copiados para o projeto (`components/liquid-glass/`) e passam a ser do projeto.

## Requisitos

- React 19 (Next.js 15+, Vite, TanStack Start, React Router)
- Tailwind CSS v4
- TypeScript (os arquivos são `.ts`/`.tsx`)
- Alias de import `@/` apontando para a pasta `src` (padrão do shadcn)
- Alguns componentes usam `@ui-sdk/core` e `@ui-sdk/react` (beta, versão `0.1.0-beta.13` nessa versão de referência); o comando de instalação já adiciona
- Os exemplos usam ícones Hugeicons (`@hugeicons/react`, `@hugeicons/core-free-icons`), opcional

## Instalar

Tudo de uma vez, em `components/liquid-glass/`:

```bash
npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/liquid-glass.json
```

Um componente só (cada página da documentação tem o seu comando), ex.:

```bash
npx shadcn@4.24.1 add https://liquidglass.onemorethink.dev/r/button.json
```

Sem o CLI: copiar `src/components/liquid-glass/` do repositório (na versão de referência acima) para `components/liquid-glass/`. Não precisa de CSS extra.

## Uso básico

```tsx
import { GlassButton } from '@/components/liquid-glass'

<GlassButton>Começar</GlassButton>
<GlassButton material="tinted" className="bg-sky-500 text-white">Salvar</GlassButton>
<GlassButton asChild><a href="/contato">Fale comigo</a></GlassButton>
```

Props do `GlassButton`: `material` (`clear` dobra o fundo, `tinted` usa a cor do `bg-*`), `size` (`sm` 32px, `md` 40, `lg` 48, `xl` 64), `tint` (0 a 1, só no clear), `icon` + `iconPosition`, `asChild`, `pull` (segura e arrasta), `tempo` (`default` ou `quick`). Velocidade da página inteira: `setGlassTempo('quick')`.

## Componentes

Button, Action Button, Button Group, Tabs, Badge, Slide to Confirm, Card, Slider, Switch, Checkbox, Select, Dropdown Menu, Popover, Menu, Search, Input, Dialog, Accordion, Toast, Date Reel e Sweep (transição de página). O repositório também traz Carousel, Counter e Lens.

## Regras importantes

- **Copiar os arquivos sem editar.** O visual está nas constantes do shader e nos valores de mola. Personalizar só por props e classes.
- Um único contexto WebGL2 desenha todo o vidro da página; o loop só roda enquanto algo se mexe (parado, não gasta CPU).
- Sem WebGL2 (ou antes do primeiro quadro) cada componente mostra um visual CSS normal, nunca uma caixa vazia. Com "reduzir movimento" as molas ficam paradas.
- O vidro "clear" repinta o que está atrás: cores, gradientes, imagens, vídeo, texto e SVG. Não repinta sombras, `::before`/`::after` nem gradiente cônico.
- Imagem de outro domínio atrás do vidro precisa de CORS, senão fica de fora.
- Tema escuro funciona sozinho: o vidro lê as cores do CSS.
- Next.js: os arquivos já vêm com `"use client"`.
- Botão só com ícone precisa de `aria-label`.

## Antes de usar num projeto

- Usar o vidro nos elementos de destaque (CTA, menu, cards principais), não em todo botão.
- Medir o desempenho no celular (Lighthouse) depois de instalar: é WebGL.
- **No site da BaronesLabs** não entra direto: o site usa React 18 e JavaScript (sem TypeScript) e não tem o alias `@/`. Usar exigiria atualizar para React 19 e configurar TypeScript e o alias.
