# Especificação de Segurança - NeuroPais Angola Backup

## 1. Invariantes do Modelo de Dados
- **Professionals**: Qualquer pessoa pode ler especialistas certificados. Somente o administrador autenticado pode criar, modificar ou apagar perfis.
- **WhatsApp Waitlist**: Qualquer pessoa pode inscrever-se fornecendo nome, telefone e data/hora. Apenas o administrador autenticado pode ler a lista, marcar como contactado ou excluir registos.
- **Contact Messages**: Qualquer pessoa pode enviar dúvidas seguras. Apenas o administrador autenticado pode ler as mensagens recebidas ou limpá-las.
- **Articles**: Qualquer pessoa pode consultar a biblioteca pedagógica de apoio. Apenas o administrador autenticado pode publicar, alterar ou apagar artigos.

## 2. Dirty Dozen Payloads (Teste de Injeção de Privilégios / Campos Fantasmas)
1. **Doz-1**: Criar um profissional livremente marcado como `certified: true` por parte de um utilizador anónimo. (Deve ser rejeitado - apenas Admin pode criar profissionais em geral, e especificamente certificados).
2. **Doz-2**: Excluir um profissional do diretório através de chamada cliente não-autenticada. (Deve retornar PERMISSION_DENIED).
3. **Doz-3**: Modificar o status de um conselho/artigo por parte de um leitor externo para injetar conteúdo maldoso. (PERMISSION_DENIED).
4. **Doz-4**: Ler a lista de espera do WhatsApp contendo PII de pais (nomes, telemóvel) sem autenticação de administrador. (PERMISSION_DENIED).
5. **Doz-5**: Adicionar um número de telefone com tamanho inválido ou de formato arbitrário injetado como ID de documento da lista de espera do WhatsApp. (PERMISSION_DENIED).
6. **Doz-6**: Remover mensagens de correspondência de outros pais anonimamente. (PERMISSION_DENIED).
7. **Doz-7**: Atualizar uma mensagem de contacto existente alterando o remetente original. (PERMISSION_DENIED).
8. **Doz-8**: Injetar campos extras não mapeados no esquema de Artigo, ex: `authorProfileScore` (Rejeitado pela regra strict de campos hasOnly).
9. **Doz-9**: Realizar consultas coleccionadoras de mensagens de contacto abertamente sem regras em vigor. (PERMISSION_DENIED).
10. **Doz-10**: Forçar o selo `certified` numa proposta de profissional alterada localmente por um participante não moderador. (PERMISSION_DENIED).
11. **Doz-11**: Injetar dados de artigos com tipos primitivos corrompidos (Ex: `content` como sendo string ao invés de array). (PERMISSION_DENIED).
12. **Doz-12**: Criar registos sem timestamps válidos ou preenchendo datas futuras fictícias. (PERMISSION_DENIED).
