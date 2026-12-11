# Fábio Gomes Barber: landing page

Landing page da barbearia Fábio Gomes Barber (Esperança, Itaboraí - RJ).
React + Vite + Tailwind v4 + Framer Motion + Lenis. Site estático, sem backend:
todo agendamento abre o WhatsApp com mensagem pronta.

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/
```

- Dados do negócio (WhatsApp, endereço, horário, serviços): `src/lib/fg.ts`
- Fotos: os espaços "FOTO EM BREVE" usam `PhotoFrame`; passe `image` para trocar pela foto real.
