# 🧠 NeuroPais — Angola

Uma plataforma web empática, moderna e segura concebida para apoiar pais em Angola com dúvidas sobre o desenvolvimento dos seus filhos, focado sobretudo na comunicação, atraso de fala e possíveis sinais de autismo. 100% gratuita, privativa e adaptada ao contexto sociocultural angolano.

## 🚀 Como fazer o deploy no Vercel

O Vercel possui suporte nativo para projetos React desenvolvidos com **Vite** e **TypeScript**. Siga estes passos simples para colocar o **NeuroPais** online em poucos minutos:

1. **Preparar o código:**
   - Faça o download do ficheiro ZIP do projeto através do menu de Definições/Exportação na barra lateral do Google AI Studio.
   - Extraia o conteúdo e inicialize um repositório Git local ou envie os ficheiros diretamente para o seu **GitHub**.

2. **No painel do Vercel:**
   - Aceda a [vercel.com](https://vercel.com) e faça login.
   - Clique em **"Add New..."** e selecione **"Project"**.
   - Importe o repositório do github que criou ou envie a pasta local.

3. **Configuração de Construção (Build Settings):**
   - O Vercel deteta automaticamente que o projeto utiliza **Vite**. Caso contrário, garanta que as configurações estão assim definidas:
     - **Framework Preset:** `Vite`
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`
   - Clique em **"Deploy"**. O site estará online com SSL gratuito e domínio próprio em menos de 1 minuto!

---

## 📝 Sugestões de Integração da Avaliação (Armazenamento de Dados)

Atualmente, a avaliação do NeuroPais processa tudo no lado do cliente com alto desempenho, preservando a total privacidade dos pais (o que aumenta o conforto e a taxa de respostas). Se quiser recolher e analisar as respostas mais tarde, aqui estão as 3 melhores soluções práticas:

### Opção 1: Google Forms Integrado (Excelente para não-programadores)
Se pretender receber as estatísticas sem mexer em código de base de dados:
1. Crie um formulário no Google Forms com exatamente as mesmas 12 perguntas e 4 opções de resposta (*Sim*, *Não*, *Às vezes*, *Não sei*).
2. Na aba **Enviar** do Google Forms, copie o link de incorporação (`<iframe>`) ou o link simples de partilha.
3. No arquivo `/src/App.tsx`, pode substituir a visualização do questionário ativo por um `<iframe>` apontando diretamente para o formulário ou fornecer um grande botão:
   ```tsx
   <iframe src="LINK_DO_SEU_GOOGLE_FORM" width="100%" height="800px" frameborder="0">Carregando...</iframe>
   ```

### Opção 2: Firebase Firestore (Desejável para uma experiência nativa)
Se quiser guardar as respostas anonimizadas no próprio sistema:
1. No arquivo `/src/App.tsx`, ao acionar a função `finishAssessment()`, faça uma chamada `fetch` para um serviço Node/Express (ou utilize a ferramenta Firebase set up diretamente no AI Studio) para enviar o objeto de respostas `answers` para uma coleção:
   ```typescript
   // Exemplo teórico de submissão
   const submeterFormulario = async () => {
     await fetch('/api/respostas', {
       method: 'POST',
       body: JSON.stringify({
         data: new Date().toISOString(),
         respostas: answers
       }),
       headers: { 'Content-Type': 'application/json' }
     });
   };
   ```

### Opção 3: Armazenamento Local (`localStorage`) — Ativo por Definição
- Se quiser que os pais possam fechar o browser e continuar a ver o resultado do relatório quando reabrirem o site, o `localStorage` do navegador é ideal. Pode acionar:
  ```typescript
  // Guardar progresso
  localStorage.setItem('neuropais_respostas', JSON.stringify(answers));
  ```

---

## 📂 Organização dos Ficheiros

- `/src/types.ts`: Definição de Modelos de Dados em TypeScript (Especialistas, Questões, Artigos).
- `/src/data.ts`: Coleções e base de dados editável (Adicione facilmente novos especialistas e novos guias aqui).
- `/src/App.tsx`: Interface completa, formulários interativos, lógica de processamento e guias de leitura.
- `/src/index.css`: Definições CSS Globais e Paleta de Cores Angolana (Menta, Sândalo, Azul céu).
