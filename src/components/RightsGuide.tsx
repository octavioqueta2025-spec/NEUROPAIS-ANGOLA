/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Scale,
  FileText,
  ClipboardList,
  Copy,
  CheckCircle,
  FileSpreadsheet,
  AlertTriangle,
  Heart,
  BookOpen,
  Send,
  Download,
  Printer,
  ChevronDown,
  ChevronUp,
  Briefcase,
  HelpCircle,
  Sparkles,
  Award
} from 'lucide-react';

const LAW_CARDS = [
  {
    id: 'law-1',
    title: 'Lei de Bases do Sistema de Educação - Lei n.º 17/16',
    subtitle: 'Direito à Educação Inclusiva e Matrícula Obrigatória',
    summary: 'A principal lei que regula o ensino em Angola estipula de forma explícita que a educação especial é transversal e deve ser integrada nas escolas regulares de ensino geral, proibindo a exclusão ou recusa de matrícula com base em deficiências ou perturbações do desenvolvimento.',
    details: 'Nos termos dos artigos correspondentes (especialmente na sua atualização pela Lei n.º 32/20), o Estado Angolano garante o direito de igualdade de oportunidades de acesso e sucesso escolar. Nenhuma escola pública ou privada em Angola pode recusar a matrícula de um aluno neurodivergente (como autismo ou trissomia). Fazer isso constitui infração grave com sanções legais.',
    citation: 'Artigo 12.º e Artigo 82.º (Educação Especial) da Lei n.º 17/16'
  },
  {
    id: 'law-2',
    title: 'Convenção da ONU sobre Direitos de Pessoas com Deficiência',
    subtitle: 'Ratificada pela Assembleia Nacional de Angola (2013)',
    summary: 'Tratado internacional de categoria constitucional que protege o direito ao desenvolvimento e acomodações razoáveis de comunicação e aprendizagem para todas as crianças.',
    details: 'Como Estado signatário, Angola compromete-se a fornecer ambientes que maximizem o desenvolvimento académico e social das crianças com incapacidade ou desvios de desenvolvimento. Isto inclui o fornecimento de material pedagógico adaptado e o respeito pelos ritmos biológicos individuais e limites sensoriais.',
    citation: 'Artigo 24.º (Educação) - Ratificação por Carta de Adesão em 2013'
  },
  {
    id: 'law-3',
    title: 'Lei da Pessoa com Deficiência - Lei n.º 21/12',
    subtitle: 'Direito à Proteção Social e Preconceito Zero',
    summary: 'Garante o enquadramento de apoio integral, reabilitação precoce e subsídios, definindo ainda penas criminais contra a discriminação da pessoa com deficiência em Angola.',
    details: 'Esta lei estabelece deveres para a família, sociedade e instituições do Estado no sentido de dar prioridade absoluta de atendimento, prioridade no acesso a cuidados de saúde reabilitadora e no desenvolvimento multifacetado nas áreas da fala, psicomotricidade e apoio neuropsicológico.',
    citation: 'Lei n.º 21/12 de 30 de Julho (Lei de Acessibilidade e Proteção)'
  }
];

const TEMPLATE_PRESETS = [
  {
    id: 'pei-request',
    title: 'Solicitação de Plano Educativo Individual (PEI)',
    desc: 'Documento formal para requerer adaptações curriculares, apoio pedagógico extra e tempos flexibilizados de testes regulamentados por lei.',
    fields: [
      { key: 'parent_name', label: 'Nome Completo do Encarregado', placeholder: 'Ex: Amélia Maria Sebastião' },
      { key: 'child_name', label: 'Nome da Criança (Aluno/a)', placeholder: 'Ex: Mateus Sebastião Queta' },
      { key: 'school_name', label: 'Nome do Colégio ou Escola Regular', placeholder: 'Ex: Escola Primária N.º 1005 - Sambizanga' },
      { key: 'school_director', label: 'Cargo do Destinatário', placeholder: 'Ex: Exmo. Senhor Diretor Pedagógico' },
      { key: 'accommodation_list', label: 'Adaptações Solicitadas (separadas por vírgula)', placeholder: 'Ex: Mais tempo para testes escritos, Pausas de regulação ao quintal, Uso de fones se barulho elevado, Sentar nas primeiras carteiras' }
    ],
    generateText: (f: any) => `À Direção Pedagógica do/a ${f.school_name || '[Nome da Escola]'}
A/C: ${f.school_director || 'Exmo. Senhor Diretor Pedagógico'}

Assunto: Requerimento de Adaptações Curriculares e Apoio Individualizado (PEI)

Eu, ${f.parent_name || '[Seu Nome Completo]'}, encarregado(a) de educação de ${f.child_name || '[Nome da Criança]'}, matriculado(a) nesta honrosa instituição de ensino, venho mui respeitosamente solicitar a Vossa Excelência a atenção pedagógica especial com vista ao sucesso escolar do(a) referido(a) estudante.

Tendo em conta que a criança apresenta desvios/especificidades no seu desenvolvimento neurocognitivo e ao abrigo da Lei de Bases de Educação de Angola (Lei n.º 17/16, Artigos 12.º e 82.º sobre Educação Inclusiva) que proíbe qualquer tipo de discriminação pedagógica, solicito formalmente que sejam acordadas as seguintes adaptações e acomodações razoáveis no decurso do ano letivo:

${f.accommodation_list ? f.accommodation_list.split(',').map((x: string) => `- ${x.trim()}`).join('\n') : '- Flexibilidade no tempo limite de avaliações escritas;\n- Direito a pausas breves de regulação sensorial fora da sala se sobrecarregado/a;\n- Avaliação de competências através de rotinas práticas complementares;\n- Posicionamento da carteira num local de menor estimulação visual e maior proximidade ao professor.'}

Acreditamos firmemente que o empenho em parceria desta escola com a nossa família fará toda a diferença no desenvolvimento deste cidadão angolano de pleno direito. Disponibilizo-me de imediato para reunir com a equipa docente e entregar os relatórios clínicos complementares das equipas de terapia.

Pede deferimento.

Luanda, aos ${new Date().toLocaleDateString('pt-AO', { day: 'numeric', month: 'long', year: 'numeric' })}.

______________________________________________
Assinatura do Encarregado: ${f.parent_name || '[Seu Nome Completo]'}`
  },
  {
    id: 'sensory-note',
    title: 'Ficha de Sensibilidade e Alerta para o Professor',
    desc: 'Um guia super prático e amigável para entregar diretamente ao professor de sala, explicando sinais de crise, gatilhos de choro e como acalmar.',
    fields: [
      { key: 'child_name', label: 'Nome da Criança', placeholder: 'Ex: Miguelito Queta' },
      { key: 'teacher_name', label: 'Nome do Professor/a da Sala', placeholder: 'Ex: Professora Maria da Conceição' },
      { key: 'triggers', label: 'Gatilhos Incomodativos (Sons, Toques, etc.)', placeholder: 'Ex: Barulho agudo da sirene do recreio, luz muito forte em cima, toques corporais sem aviso prévio' },
      { key: 'soothing_methods', label: 'Como Ajudar a Acalmar em Crise', placeholder: 'Ex: Dar a garrafa de sons caseira, permitir 5 minutos no quintal silencioso, segurar as mãos suavemente' }
    ],
    generateText: (f: any) => `FICHA DE INFORMAÇÃO COMPLEMENTAR SENSORIAL

Para: ${f.teacher_name || '[Nome da Professora]'}
Caro/a educador/a, este documento destina-se a facilitar a rotina diária de ${f.child_name || '[Nome da Criança]'} na sua sala de aula, promovendo um clima acolhedor.

As principais características de sensibilidade tátil e de regulação que devemos manter debaixo de olho são:

1. GATILHOS DE SOBRECARGA EM SALA:
   ${f.triggers || 'Ruídos intensos prolongados, chamadas de atenção verbais ríspidas, ser forçado/a a tocar em materiais melados/húmidos.'}

2. COMPORTAMENTOS SINAIS DE ALERTA:
   - A criança pode tapar os ouvidos com as mãos, começar a balançar o corpo, recusar fazer tarefas ou ficar em absoluto silêncio sem interagir.

3. COMO PROCEDER PARA ACALMAR (MÉTODOS AMIGÁVEIS):
   ${f.soothing_methods || 'Permitir que use fones abafadores no momento do recreio mais ruidoso, segurar de forma calma nas mãos, encorajar a respiração profunda em turnos e desviar o foco visual para uma cartela colorida.'}

Valorizamos profundamente a sua dedicação diária e estamos juntos para assegurar que esta sala de aula seja um refúgio de amizade e progresso!

Família de: ${f.child_name || '[Nome da Criança]'}`
  }
];

export default function RightsGuide() {
  const [activeLawId, setActiveLawId] = useState<string | null>(null);

  // Document generator state
  const [selectedTemplateId, setSelectedTemplateId] = useState('pei-request');
  const [fieldValues, setFieldValues] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);

  // Checklist state (Angolan Parent School prep check)
  const [checklist, setChecklist] = useState([
    { id: 'chk-1', text: 'Reunir todos os relatórios médicos, laudos de terapeutas da fala, psicólogos e pediatras de desenvolvimento organizado numa pasta física limpa.', checked: false },
    { id: 'chk-2', text: 'Escrever uma "Ficha de Pontos Fortes" da criança contendo o que ela mais ama (desenhos, cores, animais) e o que a acalma com eficácia em momentos de agitação.', checked: false },
    { id: 'chk-3', text: 'Preencher e imprimir o Modelo de Solicitação de PEI (abaixo) para entregar com protocolo na secretaria da escola, com cópia assinada para si.', checked: false },
    { id: 'chk-4', text: 'Solicitar uma conversa amigável de 15 minutos com os professores titulares e auxiliares de sala antes do início oficial das aulas.', checked: false },
    { id: 'chk-5', text: 'Sugira 2 adaptações baratas e práticas: por exemplo, deizar a criança sentar-se na primeira fila ou debaixo de luz natural e o uso de fones abafadores no recreio.', checked: false },
    { id: 'chk-6', text: 'Agendar um encontro trimestral com a coordenação pedagógica para rever o progresso duma forma integrada e ajustar o plano letivo com base nos ganhos.', checked: false }
  ]);

  const activeTemplate = TEMPLATE_PRESETS.find(t => t.id === selectedTemplateId) || TEMPLATE_PRESETS[0];

  const handleInputChange = (key: string, val: string) => {
    setFieldValues(prev => ({
      ...prev,
      [key]: val
    }));
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  const toggleCheck = (id: string) => {
    setChecklist(prev => prev.map(item => 
      item.id === id ? { ...item, checked: !item.checked } : item
    ));
  };

  const generatedDocumentText = activeTemplate.generateText(fieldValues);

  return (
    <div className="space-y-12 pb-16">
      
      {/* Hero Banner Section */}
      <section className="bg-gradient-to-br from-[#134062] via-[#205b8a] to-[#134062] text-white rounded-3xl p-6 md:p-12 relative overflow-hidden border border-[#134062]/30 shadow-md">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#4FA0D8]/10 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-white/5 rounded-full blur-2xl pointer-events-none -ml-16 -mb-16"></div>
        
        <div className="relative z-10 max-w-3xl space-y-5">
          <span className="inline-flex bg-[#4FA0D8] text-white text-[10px] font-mono font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
            Cidadania e Ensino Inclusivo
          </span>
          <h1 className="text-3xl md:text-5xl font-bold font-display leading-[1.1] tracking-tight text-white">
            Direitos & Recursos Escolares
          </h1>
          <p className="text-sm md:text-base text-[#D0E3F0] leading-relaxed">
            Arme-se de conhecimento e garanta que o seu filho neurodivergente beneficie de todas as oportunidades educacionais que a lei angolana protege. Use as nossas ferramentas interativas para preencher formalidades, entender os direitos da criança e planear reuniões escolares de forma simples e segura.
          </p>
          <div className="flex flex-wrap gap-4 pt-1">
            <a
              href="#guia-leis-seccao"
              className="bg-[#FAF5EF] hover:bg-white text-[#134062] font-extrabold px-5 py-3 rounded-xl text-xs md:text-sm flex items-center gap-2 transition-all shadow-sm active:scale-95"
            >
              <Scale size={16} />
              <span>Conhecer os Direitos</span>
            </a>
            <a
              href="#gerador-documentos"
              className="bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold px-5 py-3 rounded-xl text-xs md:text-sm flex items-center gap-1.5 transition-colors"
            >
              <FileText size={16} />
              <span>Gerador de Modelos de Cartas</span>
            </a>
          </div>
        </div>
      </section>

      {/* Simplified Legislative Guide of Angola */}
      <section id="guia-leis-seccao" className="space-y-6">
        <div className="text-center md:text-left space-y-1.5 max-w-2xl">
          <span className="text-xs font-mono font-extrabold text-[#4FA0D8] uppercase tracking-widest">
            Enquadramento Legal Nacional
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-[#1e3f20] font-display">
            A Legislação Angolana na Prática
          </h2>
          <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
            Sabia que o seu filho tem o direito garantido por lei de estudar numa sala de aula comum comum e receber apoio especializado? Clique nos resumos abaixo para ler os fundamentos da nossa legislação escolar e de saúde.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {LAW_CARDS.map((law) => {
            const isSelected = activeLawId === law.id;
            return (
              <div
                key={law.id}
                className={`border rounded-2xl p-5 md:p-6 bg-white transition-all duration-300 flex flex-col justify-between ${
                  isSelected 
                    ? 'border-[#134062] ring-1 ring-[#134062] shadow-md -translate-y-1' 
                    : 'border-[#EBE6DD] hover:border-gray-300 hover:shadow-xs'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="h-10 w-10 rounded-xl bg-[#D0E3F0] text-[#134062] flex items-center justify-center border border-[#4FA0D8]/20">
                    <Scale size={20} className="stroke-[2]" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="text-sm md:text-base font-extrabold text-[#1e3f20] font-display">
                      {law.title}
                    </h3>
                    <p className="text-xs font-mono text-[#4FA0D8] font-semibold">
                      {law.subtitle}
                    </p>
                  </div>
                  <p className="text-xs text-gray-600 leading-relaxed font-sans">
                    {law.summary}
                  </p>

                  <AnimatePresence>
                    {isSelected && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="pt-3 border-t border-dashed border-gray-100 overflow-hidden space-y-2 text-xs md:text-sm text-gray-700 leading-relaxed"
                      >
                        <p className="bg-[#FAF5EF] p-3 rounded-lg text-xs leading-relaxed italic text-gray-800 border border-[#d5c0a3]/20">
                          {law.details}
                        </p>
                        <p className="text-[10px] font-mono font-bold text-[#134062] bg-[#D0E3F0]/20 px-2.5 py-1 rounded-md inline-block">
                          Citação Oficial: {law.citation}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="pt-4 border-t border-gray-50 mt-4">
                  <button
                    onClick={() => setActiveLawId(isSelected ? null : law.id)}
                    className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      isSelected
                        ? 'bg-gray-100 text-gray-600 hover:bg-gray-200/80'
                        : 'bg-[#134062] text-white hover:bg-[#1a517a]'
                    }`}
                  >
                    <span>{isSelected ? 'Ocultar Fundamentação' : 'Ver Detalhes do Direito'}</span>
                    {isSelected ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Dynamic Customizable Document Generator (Letters for School Boards) */}
      <section id="gerador-documentos" className="bg-white rounded-3xl border border-[#EBE6DD] p-5 md:p-8 shadow-sm space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1.5 max-w-xl">
            <span className="text-xs font-mono font-extrabold text-[#7bb896] uppercase tracking-widest">
              Apoio Escolar Sem Burocracia
            </span>
            <h2 className="text-xl md:text-2xl font-bold text-[#1e3f20] font-display">
              Modelos de Cartas e Documentos Personalizados
            </h2>
            <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
              Responda às questões na coluna à esquerda para preencher e formatar de imediato uma carta formal personalizada pronta a imprimir, copiar ou entregar na direção pedagógica do seu filho em Angola!
            </p>
          </div>

          <div className="inline-flex bg-gray-100 p-1.5 rounded-xl border border-gray-200 shrink-0">
            {TEMPLATE_PRESETS.map((temp) => (
              <button
                key={temp.id}
                onClick={() => {
                  setSelectedTemplateId(temp.id);
                  setFieldValues({});
                }}
                className={`px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                  selectedTemplateId === temp.id 
                    ? 'bg-[#134062] text-white shadow-xs' 
                    : 'text-gray-600 hover:text-[#134062] hover:bg-gray-200/60'
                }`}
              >
                {temp.title}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-4 border-t border-gray-100">
          
          {/* Question fields section on the left */}
          <div className="lg:col-span-5 bg-gray-50/70 border border-gray-100 rounded-2xl p-5 space-y-4">
            <div className="space-y-1">
              <h3 className="text-xs font-bold font-mono text-[#134062] uppercase tracking-wider">
                Preencha os Seus Dados
              </h3>
              <p className="text-[11px] text-gray-400">
                Responda para moldar o texto. Os dados permanecem sempre seguros no seu dispositivo local.
              </p>
            </div>

            <div className="space-y-4" id="generator-form-fields-box">
              {activeTemplate.fields.map((field) => (
                <div key={field.key} className="space-y-1">
                  <label className="block text-xs font-bold text-gray-700">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={fieldValues[field.key] || ''}
                    onChange={(e) => handleInputChange(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full px-3 py-2 bg-white border border-gray-200 rounded-xl focus:border-[#134062] outline-none text-xs text-gray-800 transition-colors placeholder:text-gray-300"
                  />
                </div>
              ))}
            </div>

            <div className="bg-[#D0E3F0]/30 rounded-xl p-3 border border-[#4FA0D8]/15 flex gap-2 text-[11px] text-[#134062] leading-relaxed">
              <Sparkles size={16} className="shrink-0 text-[#4FA0D8] mt-0.5" />
              <p>
                <strong>Dica de Sucesso:</strong> Seja sempre amigável e colaborativo/a no trato. O colégio trabalha melhor como parceiro do desenvolvimento do seu filho do que no confronto rígido das leis.
              </p>
            </div>
          </div>

          {/* Interactive Live Document Preview Panel and Clipboard Copy Actions */}
          <div className="lg:col-span-7 flex flex-col justify-between border border-gray-200 rounded-2xl bg-white overflow-hidden shadow-xs">
            
            {/* Upper preview title status toolbar */}
            <div className="bg-gray-50/50 border-b border-gray-100 px-5 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-gray-800">
                <FileText size={14} className="text-[#134062]" />
                <span>Visualização do Documento Impressível</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-[10px] font-mono text-gray-400 font-bold uppercase">Preenchimento Dinâmico</span>
              </div>
            </div>

            {/* Document sheet body content area */}
            <div className="p-6 md:p-8 bg-amber-50/10 min-h-[350px] font-serif text-sm leading-relaxed text-gray-800 select-all whitespace-pre-wrap border-b border-gray-100">
              {generatedDocumentText}
            </div>

            {/* Print and clipboard utility bar at the bottom */}
            <div className="p-4 bg-gray-50 flex flex-wrap gap-2.5 justify-between items-center">
              <p className="text-[11px] text-gray-400">
                Pode selecionar o texto acima livremente para editar as suas frases em processadores como o Word ou e-mail.
              </p>
              
              <div className="flex gap-2">
                <button
                  onClick={() => handleCopyText(generatedDocumentText)}
                  className={`px-4.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer active:scale-95 ${
                    copied 
                      ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
                      : 'bg-[#134062] hover:bg-[#1f5681] text-white'
                  }`}
                  id="btn-copy-template-school"
                >
                  {copied ? <CheckCircle size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copiado com Sucesso!' : 'Copiar Texto'}</span>
                </button>
                <button
                  onClick={() => window.print()}
                  className="bg-white hover:bg-gray-100 text-gray-700 border border-gray-200 px-3 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Imprimir Página"
                >
                  <Printer size={14} />
                  <span className="hidden sm:inline">Imprimir</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* Interactive Parent-School Checklist section */}
      <section className="bg-gradient-to-br from-[#FAF8F5] via-[#FCFAF8] to-[#FAF8F5] border border-[#EBE6DD] rounded-3xl p-6 md:p-10 shadow-xs space-y-6">
        <div className="space-y-1.5 max-w-2xl text-center md:text-left">
          <span className="text-xs font-mono font-extrabold text-[#7bb896] uppercase tracking-widest">
            Preparação Prática de Encontros
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-[#1e3f20] font-display">
            Checklist de Preparação para Reuniões Escolares
          </h2>
          <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
            Organizar reuniões escolares sem stress é viável! Clique nas caixas abaixo para marcar e monitorar o seu estado de preparação passo a passo antes de ir conversar com o corpo pedagógico do seu filho.
          </p>
        </div>

        {/* Dynamic task list grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3" id="school-chk-grid-list">
          {checklist.map((item) => (
            <div
              key={item.id}
              onClick={() => toggleCheck(item.id)}
              className={`border p-4 rounded-xl flex items-start gap-3.5 cursor-pointer select-none transition-all ${
                item.checked 
                  ? 'bg-[#1e3f20]/5 border-[#1e3f20] shadow-xs opacity-75' 
                  : 'bg-white border-gray-200/80 hover:border-gray-300'
              }`}
            >
              <div className={`h-5 w-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                item.checked 
                  ? 'bg-[#1e3f20] border-[#1e3f20] text-white animate-scale-punch' 
                  : 'border-gray-300 bg-white'
              }`}>
                {item.checked && <CheckCircle size={12} className="stroke-[3]" />}
              </div>
              
              <p className={`text-xs md:text-sm leading-relaxed transition-colors ${
                item.checked ? 'text-gray-500 line-through decoration-gray-300/60' : 'text-gray-700 font-medium'
              }`}>
                {item.text}
              </p>
            </div>
          ))}
        </div>

        {/* Educational supportive card bottom context */}
        <div className="bg-[#FAF5EF] rounded-2xl p-4 md:p-5 border border-[#d5c0a3]/20 flex items-start gap-3.5 text-xs md:text-sm text-gray-600 leading-relaxed max-w-4xl mx-auto">
          <BookOpen className="shrink-0 text-[#1e3f20] mt-0.5" size={18} />
          <p>
            <strong>Lembre-se Sempre:</strong> A escola inclusiva é um direito supremo da sua criança em Angola. Se enfrentar barreiras injustas como a recusa de matrículas ou total negligência pedagógica, não hesite em procurar a orientação jurídica de advogados especialistas locais ou recorrer à comissão de direitos humanos mais próxima de si.
          </p>
        </div>

      </section>

    </div>
  );
}
