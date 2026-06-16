/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { jsPDF } from 'jspdf';
import { 
  BookOpen, 
  ShieldCheck, 
  FileText, 
  Milestone, 
  Search, 
  Crown, 
  CheckCircle2, 
  HelpCircle, 
  AlertTriangle, 
  FileSignature, 
  Printer, 
  Download, 
  ExternalLink,
  ChevronDown,
  Info,
  Users,
  Award,
  Lock
} from 'lucide-react';

interface DocSection {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<any>;
  color: string;
  content: {
    title: string;
    paragraphs: {
      type: 'paragraph' | 'list' | 'warning' | 'tip' | 'info';
      title?: string;
      text: string | string[];
    }[];
  }[];
}

const DOCUMENTATION_DATA: DocSection[] = [
  {
    id: 'manual-premium',
    title: 'Manual de Operações Premium',
    subtitle: 'Directrizes práticas e operacionais para os profissionais de destaque.',
    icon: Crown,
    color: 'from-amber-500 to-amber-700 text-amber-600 bg-amber-50 border-amber-200',
    content: [
      {
        title: '1. Funcionamento e Algoritmo de Destaque Nacional',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'O Plano Premium foi desenhado para financiar a existência e sustentabilidade técnica da plataforma NeuroPais Angola, ao mesmo tempo que privilegia os especialistas aderentes com máxima visibilidade e ferramentas avançadas de interação clínica.'
          },
          {
            type: 'list',
            text: [
              'Prioridade Absoluta na Pesquisa: Os profissionais com o Plano Premium Activo surgem sempre indexados no topo dos resultados do directório nacional, independentemente da proximidade alfabética.',
              'Identidade Visual Distinta: Presença de um card enriquecido com borda dourada texturizada, gradientes de luz solar e os ícones de reconhecimento "Crown (Coroa)" e "Selo Premium" em destaque.',
              'Ligação Directa ao WhatsApp: Criação de um atalho directo que reencaminha a família interessada directamente para o número de contacto preferencial do profissional, encurtando o tempo de resposta clínico.'
            ]
          }
        ]
      },
      {
        title: '2. Critérios de Conduta e Atendimento no Ecossistema',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'A adesão ao Plano Premium não isenta o profissional do dever de rigor científico e ético. O utilizador premium assume perante as famílias o compromisso de:'
          },
          {
            type: 'list',
            text: [
              'Resposta num prazo máximo de 48 horas úteis para novos contactos recebidos por via da plataforma.',
              'Comunicação assertiva e transparente quanto a honorários, duração de consultas e modalidades (presencial ou teleconsulta).',
              'Não discriminação socioeconómica em solicitações iniciais de orientação.'
            ]
          },
          {
            type: 'warning',
            text: 'O não cumprimento reiterado dos prazos de resposta ou a identificação de más práticas clínicas reportadas de forma fundamentada por famílias poderá implicar a suspensão temporária do perfil, sem direito a reembolso do valor da subscrição.'
          }
        ]
      },
      {
        title: '3. Procedimento de Activação e Verificação financeira',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'A ativação do Selo Premium em Angola é processada através de transferência bancária para a conta oficial indicada.'
          },
          {
            type: 'info',
            text: 'Após submeter o comprovativo clínico e o talão de depósito no formulário de adesão, a equipa técnica liderada por Octávio Queta efetua a conferência bancária e valida as credenciais da Cédula num prazo máximo de 24 horas.'
          }
        ]
      }
    ]
  },
  {
    id: 'codigo-etica',
    title: 'Código de Ética e Conduta Clínico-Pedagógica',
    subtitle: 'Nossos pilares de compromisso científico, sigilo e integridade das famílias.',
    icon: ShieldCheck,
    color: 'from-[#1e3f20] to-[#2f563d] text-[#1e3f20] bg-emerald-50 border-emerald-200',
    content: [
      {
        title: '1. O Princípio Supremo do "Interesse Superior da Criança"',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'Em perfeita concordância com a Carta dos Direitos da Criança e a legislação angolana em vigor, todas as interações efetuadas na plataforma NeuroPais devem visar em primeiro lugar a segurança física, mental e o desenvolvimento global do menor.'
          },
          {
            type: 'tip',
            text: 'A triagem inicial obtida no Guia de Observação é estritamente indicativa. Nenhum profissional parceiro deve emitir diagnósticos definitivos com base unicamente em questionários digitais sem uma sessão formal de avaliação clínica.'
          }
        ]
      },
      {
        title: '2. Sigilo Profissional e Confidencialidade Absoluta',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'Ao ter acesso a dados do desenvolvimento ou termos partilhados pelas famílias, os especialistas parceiros obrigam-se ao sigilo absoluto consagrado profissionalmente:'
          },
          {
            type: 'list',
            text: [
              'É proibida a partilha pública de excertos de conversações, relatórios e e-mails de utentes que contactem o especialista por intermédio da plataforma, mesmo com omissão de nomes.',
              'Os canais integrados de correio da base de dados NeuroPais são restritos apenas aos directores e auditores da plataforma, não sendo expostos a entidades terceiras ou motores de pesquisa.'
            ]
          }
        ]
      },
      {
        title: '3. Regras de Interação e Encaminhamento Ético',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'Os profissionais de saúde e educação registados na plataforma comprometem-se a atuar de forma interdisciplinar. Sempre que determinado caso clínico ultrapasse a esfera de competência individual (por exemplo, necessidade de apoio de Terapia da Fala em simultâneo com Psicologia), o especialista deve encaminhar a família de forma ética e construtiva, preferencialmente incentivando a consulta com os demais parceiros verificados angolanos.'
          }
        ]
      }
    ]
  },
  {
    id: 'termos-uso',
    title: 'Termos de Uso do Diretório',
    subtitle: 'Enquadramento legal de responsabilidades, termos de aceitação e adesão.',
    icon: FileText,
    color: 'from-blue-500 to-blue-700 text-blue-600 bg-blue-50 border-blue-200',
    content: [
      {
        title: '1. Objecto e Cariz do Serviço',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'O Diretório de Especialistas NeuroPais Angola é um serviço de utilidade pública e intermediação informativa que visa mapear especialistas do neurodesenvolvimento em Angola (Luanda, Benguela, Huambo, Huíla, Cabinda, Namibe e restantes capitais provinciais).'
          },
          {
            type: 'paragraph',
            text: 'A plataforma não constitui em si mesma uma clínica médica ou uma corporação terapêutica. O registo de um profissional no diretório não cria um vínculo empregatício ou de representação civil entre o profissional e a direcção do NeuroPais.'
          }
        ]
      },
      {
        title: '2. Requisitos de Ingressão e Verificação de Cédula',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'Para garantir o nível de confiabilidade da plataforma, qualquer profissional que se candidate ao diretório deve cumprir os requisitos cumulativos seguintes:'
          },
          {
            type: 'list',
            text: [
              'Apresentação de número de inscrição válido em Ordem Profissional de Angola (v.g. Ordem dos Médicos, Ordem dos Psicólogos, Ministério da Saúde).',
              'Declaração de honra sobre idoneidade científica do seu plano de formação e experiência na área de pediatria ou neurodesenvolvimento.',
              'Consentimento expresso para recepção de contactos via canais oficiais de email ou telemóvel da sua actividade privada.'
            ]
          },
          {
            type: 'warning',
            text: 'A falsificação de credenciais profissionais constitui crime de Usurpação de Funções e Falsas Declarações à luz do Código Penal Angolano em vigor, sendo de imediato denunciada às autoridades competentes e as contas imediatamente eliminadas.'
          }
        ]
      },
      {
        title: '3. Responsabilidade Sobre a Prática Médica e Terapêutica',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'O profissional registado é o único e exclusivo responsável pelo aconselhamento, consulta, exames e tratamentos fornecidos à família que o contactar. O NeuroPais Angola e sua respectiva direcção declinam qualquer responsabilidade civil ou criminal decorrente de más práticas, falsos prognósticos ou omissões cometidas por médicos ou terapeutas listados no directório.'
          }
        ]
      }
    ]
  },
  {
    id: 'privacidade-dados',
    title: 'Política de Privacidade (LGPDP Angola)',
    subtitle: 'Conformidade com a Lei n.º 22/11 de Proteção de Dados Pessoais de Angola.',
    icon: Lock,
    color: 'from-emerald-600 to-emerald-800 text-emerald-700 bg-[#FAF8F5] border-gray-200',
    content: [
      {
        title: '1. Coleta Ética e Consentimento Livre',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'Em inteira conformidade com a Lei n.º 22/11, de 17 de Junho — Lei da Protecção de Dados Pessoais (LGPDP) de Angola — a NeuroPais assegura que nenhum dado clínico ou de identificação de menores é recolhido sem o consentimento prévio, explícito, informado e claro do progenitor ou tutor legal.'
          }
        ]
      },
      {
        title: '2. Proteção Tecnológica de Dados Sensíveis de Menores',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'Os dados recolhidos através do questionário pedagógico (Guia de Observação) ou pelo canal seguro do contacto privado com administradores possuem a máxima salvaguarda:'
          },
          {
            type: 'list',
            text: [
              'Armazenamento em Infraestrutura Segura Cloud, com restação de chaves criptográficas exclusivas e encriptação em trânsito e repouso.',
              'Blindagem das Regras de Segurança no nível de base de dados, garantindo que o acesso a registos em base de dados seja circunscrito aos administradores formais do projecto, impedindo acessos externos fortuitos.',
              'Eliminação programada definitiva das mensagens da caixa de entrada a pedido imediato da família proprietária dos dados.'
            ]
          }
        ]
      },
      {
        title: '3. Exercício de Direitos do Titular dos Dados',
        paragraphs: [
          {
            type: 'paragraph',
            text: 'Ao abrigo do disposto na Lei n.º 22/11, os encarregados de educação e profissionais têm pleno direito de:'
          },
          {
            type: 'list',
            text: [
              'Direito ao Acesso: Obter informações sobre se os seus dados estão a ser tratados e de que forma.',
              'Direito à Retificação: Solicitar correções de informações erróneas ou de cédulas desatualizadas.',
              'Direito ao Apagamento (Direito ao Esquecimento): Requerer a exclusão imediata e perpétua de todo e qualquer rasto clínico ou contacto clínico do diretório.'
            ]
          },
          {
            type: 'info',
            text: 'Para exercer qualquer um destes eixos de direitos, o utilizador deverá submeter uma mensagem simples através do canal "Fale Connosco" ou contactar o encarregado administrativo Octávio Queta que dará resposta no tempo regulamentar.'
          }
        ]
      }
    ]
  }
];

export default function Documentation() {
  const [activeTab, setActiveTab] = useState<string>('manual-premium');
  const [searchQuery, setSearchQuery] = useState('');

  // Interactive verification and download states
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [showCertModal, setShowCertModal] = useState(false);
  const [certCopied, setCertCopied] = useState(false);

  // Expandable sections inside the selected doc
  const [expandedSectionIndex, setExpandedSectionIndex] = useState<number | null>(0);

  const selectedDoc = DOCUMENTATION_DATA.find(doc => doc.id === activeTab) || DOCUMENTATION_DATA[0];

  const handlePrint = () => {
    try {
      // Create hidden iframe if it doesn't exist
      const iframeId = 'neuro-print-iframe';
      let iframe = document.getElementById(iframeId) as HTMLIFrameElement;
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = iframeId;
        iframe.style.position = 'fixed';
        iframe.style.right = '0';
        iframe.style.bottom = '0';
        iframe.style.width = '0';
        iframe.style.height = '0';
        iframe.style.border = '0';
        iframe.style.outline = 'none';
        iframe.style.pointerEvents = 'none';
        document.body.appendChild(iframe);
      }

      const title = selectedDoc.title;
      const subtitle = selectedDoc.subtitle;
      
      let htmlContent = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>${title}</title>
            <style>
              body {
                font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
                color: #212529;
                padding: 30px;
                line-height: 1.6;
                background: #fff;
              }
              .header {
                border-bottom: 2px solid #1e3f20;
                padding-bottom: 15px;
                margin-bottom: 25px;
              }
              .org-title {
                font-size: 11px;
                font-weight: bold;
                letter-spacing: 1.5px;
                color: #7bb896;
                text-transform: uppercase;
                margin-bottom: 5px;
              }
              h1 {
                color: #1e3f20;
                font-size: 26px;
                margin: 0 0 5px 0;
              }
              h2 {
                color: #555;
                font-size: 13px;
                font-weight: normal;
                font-style: italic;
                margin: 0;
              }
              h3 {
                color: #1e3f20;
                font-size: 15px;
                border-bottom: 1px solid #eaeaea;
                padding-bottom: 5px;
                margin-top: 30px;
                margin-bottom: 12px;
              }
              p {
                font-size: 13px;
                margin: 0 0 12px 0;
                color: #444;
              }
              ul {
                padding-left: 20px;
                margin: 0 0 15px 0;
              }
              li {
                font-size: 12.5px;
                margin-bottom: 6px;
                color: #444;
              }
              .box {
                background-color: #faf8f5;
                border-left: 3px solid #ddd;
                border-radius: 4px;
                padding: 12px 15px;
                font-size: 12px;
                margin: 15px 0;
              }
              .warning {
                background-color: #fef2f2;
                border-left-color: #fca5a5;
                color: #991b1b;
              }
              .tip {
                background-color: #fef3c7;
                border-left-color: #fcd34d;
                color: #92400e;
              }
              .info {
                background-color: #eff6ff;
                border-left-color: #bfdbfe;
                color: #1e40af;
              }
              .footer {
                margin-top: 50px;
                border-top: 1px solid #eaeaea;
                padding-top: 15px;
                font-size: 10px;
                color: #777;
                line-height: 1.4;
              }
              @media print {
                body {
                  padding: 10px;
                }
              }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="org-title">NeuroPais Angola</div>
              <h1>${title}</h1>
              <h2>${subtitle}</h2>
            </div>
      `;

      selectedDoc.content.forEach((sec) => {
        htmlContent += `<h3>${sec.title}</h3>`;
        sec.paragraphs.forEach((p) => {
          if (p.type === 'paragraph') {
            const text = typeof p.text === 'string' ? p.text : p.text.join(' ');
            htmlContent += `<p>${text}</p>`;
          } else if (p.type === 'list' && Array.isArray(p.text)) {
            htmlContent += `<ul>`;
            p.text.forEach((item) => {
              const parts = item.split(':');
              if (parts.length > 1) {
                htmlContent += `<li><strong>${parts[0]}:</strong>${parts.slice(1).join(':')}</li>`;
              } else {
                htmlContent += `<li>${item}</li>`;
              }
            });
            htmlContent += `</ul>`;
          } else {
            const text = typeof p.text === 'string' ? p.text : p.text.join(' ');
            const label = p.type === 'warning' 
              ? 'ALERTA DE SEGURANÇA:' 
              : p.type === 'tip' 
                ? 'RECOMENDAÇÃO PEDAGÓGICA:' 
                : 'NOTA INFORMATIVA:';
            
            htmlContent += `
              <div class="box ${p.type}">
                <strong>${label}</strong>
                <div style="margin-top: 4px;">${text}</div>
              </div>
            `;
          }
        });
      });

      htmlContent += `
            <div class="footer">
              <div>Este documento constitui cópia oficial indexada para fins operacional-clínicos e administrativo-pedagógicos.</div>
              <div>Canal de Apoio ao Neurodesenvolvimento Infantil | Diretor do Projeto: Octávio Queta</div>
              <div>Cópia certificada conforme os regulamentos da Lei n.º 22/11 de Proteção de Dados Pessoais de Angola.</div>
              <div style="margin-top: 4px; font-weight: bold; font-family: monospace;">Chave do Certificado: NP-AO-2026-SECURE-LGPDP-858832771</div>
            </div>
          </body>
        </html>
      `;

      const docWrite = iframe.contentDocument || iframe.contentWindow?.document;
      if (docWrite) {
        docWrite.open();
        docWrite.write(htmlContent);
        docWrite.close();

        // Let styles and structure compile, then trigger print
        setTimeout(() => {
          if (iframe.contentWindow) {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
          }
        }, 350);
      } else {
        // Fallback to general window print if iframe is inaccessible
        window.print();
      }
    } catch (e) {
      console.error("Iframe print helper failed, triggering window.print fallback", e);
      window.print();
    }
  };

  const handleCopyCert = () => {
    navigator.clipboard.writeText('NP-AO-2026-SECURE-LGPDP-858832771');
    setCertCopied(true);
    setTimeout(() => setCertCopied(false), 2000);
  };

  const handleDownloadPDF = () => {
    setIsDownloading(true);
    setDownloadSuccess(false);

    setTimeout(() => {
      try {
        const doc = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4'
        });

        const docTitle = selectedDoc.title;
        const docSubtitle = selectedDoc.subtitle;

        // Custom styling: Header panel background
        doc.setFillColor(30, 63, 32); // Deep forest green (#1e3f20)
        doc.rect(0, 0, 210, 38, 'F');

        // Header Text elements with safe Portuguese accentuation
        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(18);
        doc.text("NEUROPAIS ANGOLA", 15, 16);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(215, 215, 215);
        doc.text("Documentacao Oficial & Regulamentar do Projecto", 15, 22);
        doc.text("Director do Projecto: Octavio Queta", 15, 27);
        doc.text("Plataforma Digital de Neurodesenvolvimento Infantil", 15, 32);

        // Date & Stamp right-aligned in header panel
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(8);
        doc.text("Revisao: Julho de 2026", 150, 16);
        doc.text("Certificado: LGPDP-2026", 150, 22);
        doc.setFont('helvetica', 'bold');
        doc.text("STATUS: ATIVO & REGISTADO", 150, 28);

        // Document Body Title
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(30, 63, 32);
        doc.text(docTitle.toUpperCase(), 15, 52);

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(10);
        doc.setTextColor(110, 110, 110);
        
        // Wrap subtitle to content width (180mm)
        const subtitleLines = doc.splitTextToSize(docSubtitle, 180);
        doc.text(subtitleLines, 15, 58);

        let yPosition = 58 + (subtitleLines.length * 5) + 6;

        selectedDoc.content.forEach((sec) => {
          // Check for overflow before starting a section
          if (yPosition > 250) {
            doc.addPage();
            yPosition = 20;
          }

          // Section Title
          doc.setFont('helvetica', 'bold');
          doc.setFontSize(11);
          doc.setTextColor(30, 63, 32);
          doc.text(sec.title, 15, yPosition);
          yPosition += 5;

          // Draw a small line below title
          doc.setDrawColor(220, 220, 220);
          doc.line(15, yPosition - 1, 195, yPosition - 1);
          yPosition += 3;

          sec.paragraphs.forEach((p) => {
            if (p.type === 'paragraph') {
              doc.setFont('helvetica', 'normal');
              doc.setFontSize(9.5);
              doc.setTextColor(60, 60, 60);

              const plainText = typeof p.text === 'string' ? p.text : p.text.join(' ');
              const lines = doc.splitTextToSize(plainText, 180);
              const blockHeight = lines.length * 5;

              if (yPosition + blockHeight > 275) {
                doc.addPage();
                yPosition = 20;
              }

              doc.text(lines, 15, yPosition);
              yPosition += blockHeight + 5;
            } else if (p.type === 'list' && Array.isArray(p.text)) {
              p.text.forEach((item) => {
                doc.setFont('helvetica', 'normal');
                doc.setFontSize(9);
                doc.setTextColor(60, 60, 60);

                const cleanItem = `* ${item}`;
                const lines = doc.splitTextToSize(cleanItem, 172);
                const blockHeight = lines.length * 5;

                if (yPosition + blockHeight > 275) {
                  doc.addPage();
                  yPosition = 20;
                }

                doc.text(lines, 18, yPosition);
                yPosition += blockHeight + 3;
              });
              yPosition += 2;
            } else if (p.type === 'warning' || p.type === 'tip' || p.type === 'info') {
              const label = p.type === 'warning' 
                ? 'ALERTA DE SEGURANCA & RESPONSABILIDADE:' 
                : p.type === 'tip' 
                  ? 'RECOMENDACAO PEDAGOGICA:' 
                  : 'NOTA CLINICO-INFORMATIVA:';
              
              if (p.type === 'warning') {
                doc.setFillColor(254, 242, 242); 
                doc.setDrawColor(252, 165, 165); 
                doc.setTextColor(153, 27, 27); 
              } else if (p.type === 'tip') {
                doc.setFillColor(254, 243, 199); 
                doc.setDrawColor(252, 211, 77); 
                doc.setTextColor(146, 64, 14); 
              } else {
                doc.setFillColor(239, 246, 255); 
                doc.setDrawColor(191, 219, 254); 
                doc.setTextColor(30, 64, 175); 
              }

              const plainText = typeof p.text === 'string' ? p.text : p.text.join(' ');
              const headingLines = doc.splitTextToSize(label, 170);
              const textLines = doc.splitTextToSize(plainText, 170);
              const allLines = [...headingLines, ...textLines];
              const blockHeight = (allLines.length * 4.5) + 6;

              if (yPosition + blockHeight > 275) {
                doc.addPage();
                yPosition = 20;
              }

              // Draw rect container background & border
              doc.rect(15, yPosition, 180, blockHeight, 'FD');
              
              // Print contents inside container
              doc.setFont('helvetica', 'bold');
              doc.text(headingLines, 20, yPosition + 5);
              
              doc.setFont('helvetica', 'normal');
              doc.text(textLines, 20, yPosition + 5 + (headingLines.length * 4.5));
              
              yPosition += blockHeight + 6;
            }
          });
          yPosition += 3;
        });

        // Safe spacing for end metadata cert
        if (yPosition + 32 > 275) {
          doc.addPage();
          yPosition = 20;
        }

        yPosition += 4;
        doc.setDrawColor(200, 200, 200);
        doc.line(15, yPosition, 195, yPosition);
        yPosition += 6;

        // Footer Metadata Signatures
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(120, 120, 120);
        doc.text("Este documento constitui copia oficial indexada e gerada em tempo real para fins juridico-administrativos.", 15, yPosition);
        doc.text("Protegido por Direitos de Autor e regulado para preservacao de seguranca de dados de menores em Angola.", 15, yPosition + 4);
        doc.text("Assinado eletronicamente por: Octavio Queta, Diretor Geral do NeuroPais Angola.", 15, yPosition + 8);
        doc.text("Chave de Autenticidade LGPDP: NP-AO-2026-SECURE-LGPDP-858832771", 15, yPosition + 12);

        // Document output trigger
        doc.save(`NeuroPais_${selectedDoc.id}.pdf`);
        setDownloadSuccess(true);
      } catch (err) {
        console.error("PDF generation failed, falling back to markdown standard", err);
        // Fallback gracefully to markdown download if anything fails with parameters
        const title = selectedDoc.title;
        const subtitle = selectedDoc.subtitle;
        let contentStr = `# ${title}\n## ${subtitle}\n\n`;
        contentStr += `========================================================================\n`;
        contentStr += `NeuroPais Angola - Canal Oficial de Apoio ao Neurodesenvolvimento Infantil\n`;
        selectedDoc.content.forEach((sec) => {
          contentStr += `### ${sec.title}\n\n`;
          sec.paragraphs.forEach((p) => {
            if (p.type === 'paragraph') {
              contentStr += `${p.text}\n\n`;
            } else if (p.type === 'list' && Array.isArray(p.text)) {
              p.text.forEach((item) => {
                contentStr += `- ${item}\n`;
              });
              contentStr += `\n`;
            } else {
              contentStr += `[${p.type.toUpperCase()}] ${p.text}\n\n`;
            }
          });
        });

        const blob = new Blob([contentStr], { type: 'text/markdown;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `NeuroPais_${selectedDoc.id}.txt`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setDownloadSuccess(true);
      } finally {
        setIsDownloading(false);
        setTimeout(() => setDownloadSuccess(false), 3000);
      }
    }, 1200);
  };

  return (
    <div className="space-y-8" id="neuro-documentation-container">
      {/* Header section with clean visual layout */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#7bb896] bg-[#1e3f20]/5 px-3 py-1 rounded-full">
          Documentos Oficiais & Operação
        </span>
        <h1 className="text-2xl md:text-4xl font-extrabold font-display text-[#1e3f20] leading-tight flex items-center justify-center gap-2">
          <BookOpen className="text-[#7bb896] stroke-[2.5]" size={28} />
          <span>Manual Clínico e Legal da NeuroPais</span>
        </h1>
        <p className="text-xs md:text-sm text-gray-500 leading-relaxed max-w-2xl">
          Centralizamos as nossas normas operacionais, códigos de ética profissional, termos de subscrição de especialistas e políticas de privacidade segundo as leis da República de Angola.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: NAVIGATION RAIL FOR DOCUMENTS */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider px-2 block m-0">
              Categorias Disponíveis
            </h3>
            
            <div className="space-y-1.5">
              {DOCUMENTATION_DATA.map((doc) => {
                const IconComponent = doc.icon;
                const isSelected = doc.id === activeTab;
                return (
                  <button
                    key={doc.id}
                    onClick={() => {
                      setActiveTab(doc.id);
                      setExpandedSectionIndex(0); // Reset accordion to first item
                    }}
                    className={`w-full text-left px-4 py-3 rounded-xl flex items-start gap-3 transition-all duration-250 cursor-pointer ${
                      isSelected 
                        ? 'bg-gradient-to-r from-[#1e3f20] to-[#244c26] text-white shadow-xs' 
                        : 'bg-transparent text-gray-600 hover:bg-gray-50 border border-transparent hover:border-gray-100'
                    }`}
                  >
                    <IconComponent className={`shrink-0 mt-0.5 ${isSelected ? 'text-amber-300' : 'text-[#7bb896]'}`} size={18} />
                    <div className="space-y-0.5">
                      <div className="font-bold text-xs md:text-sm leading-tight">
                        {doc.title}
                      </div>
                      <p className={`text-[10px] m-0 ${isSelected ? 'text-gray-200' : 'text-gray-400'} line-clamp-1`}>
                        {doc.subtitle}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Quick Actions Footer Box */}
            <div className="pt-4 border-t border-gray-100 space-y-2">
              <button 
                onClick={handlePrint}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-[#FAF8F5] border border-gray-200 text-gray-700 hover:bg-gray-100 text-[11px] font-bold py-2 px-3 rounded-xl cursor-pointer transition-colors"
              >
                <Printer size={13} />
                <span>Imprimir Documento Selecionado</span>
              </button>

              <div className="bg-[#FAF5EF] text-gray-600 p-3 rounded-xl border border-[#d5c0a3]/25 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-[#1e3f20] text-[10px] uppercase tracking-wide">
                  <Info size={11} className="text-[#d5c0a3]" />
                  <span>Dúvidas Éticas?</span>
                </div>
                <p className="text-[10px] text-gray-500 m-0 leading-relaxed">
                  Para esclarecimento de dúvidas regulamentares, por favor contacte o criador <strong>Octávio Queta</strong>.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INTERACTIVE DOCUMENT READER CONTAINER */}
        <div className="lg:col-span-8 bg-white border border-gray-100 rounded-3xl p-6 md:p-8 shadow-xs space-y-6">
          
          {/* Active document meta-header */}
          <div className="flex items-center justify-between border-b border-gray-100 pb-5">
            <div className="space-y-1 text-left">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold uppercase font-mono tracking-widest px-2.5 py-0.5 rounded-full border ${selectedDoc.id === 'manual-premium' ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-emerald-50 text-[#1e3f20] border-emerald-200'}`}>
                  {selectedDoc.id === 'manual-premium' ? <Crown size={10} className="fill-amber-500 text-amber-500" /> : <ShieldCheck size={10} />}
                  <span>{selectedDoc.id === 'manual-premium' ? 'Parceiro Premium' : 'Geral & Ética'}</span>
                </span>
                <span className="text-[10px] text-gray-400 font-mono">Última Revisão: Julho 2026</span>
              </div>
              <h2 className="text-xl md:text-2xl font-bold font-display text-[#1e3f20] m-0">
                {selectedDoc.title}
              </h2>
              <p className="text-xs text-gray-500 m-0">
                {selectedDoc.subtitle}
              </p>
            </div>
          </div>

          {/* Interactive Sections List (Accordion type layout for readability) */}
          <div className="space-y-4">
            {selectedDoc.content.map((sec, idx) => {
              const isExpanded = expandedSectionIndex === idx;
              return (
                <div 
                  key={idx}
                  className={`border rounded-2xl overflow-hidden transition-all duration-200 ${
                    isExpanded 
                      ? 'border-[#7bb896]/30 bg-[#FAF8F5]/30 shadow-2xs' 
                      : 'border-gray-100 hover:border-gray-200 bg-white'
                  }`}
                >
                  {/* Accordion Trigger Header Button */}
                  <button
                    onClick={() => setExpandedSectionIndex(isExpanded ? null : idx)}
                    className="w-full text-left px-5 py-4 flex items-center justify-between gap-4 cursor-pointer focus:outline-none"
                  >
                    <span className="font-bold text-xs md:text-sm text-[#1e3f20] hover:text-[#7bb896] transition-colors leading-tight">
                      {sec.title}
                    </span>
                    <ChevronDown 
                      size={16} 
                      className={`text-gray-400 transition-transform duration-250 shrink-0 ${isExpanded ? 'rotate-180 text-[#7bb896]' : ''}`} 
                    />
                  </button>

                  {/* Expandable Content Area */}
                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                      >
                        <div className="px-5 pb-5 pt-1 border-t border-gray-100/60 space-y-4 content-text text-left">
                          {sec.paragraphs.map((p, pIdx) => {
                            if (p.type === 'paragraph') {
                              return (
                                <p key={pIdx} className="text-xs md:text-sm text-gray-600 leading-relaxed m-0">
                                  {p.text}
                                </p>
                              );
                            } else if (p.type === 'list' && Array.isArray(p.text)) {
                              return (
                                <ul key={pIdx} className="space-y-2 pl-4 list-none m-0">
                                  {p.text.map((item, itemIdx) => {
                                    // Highlight label prefix if contains colon
                                    const parts = item.split(':');
                                    return (
                                      <li key={itemIdx} className="text-xs md:text-sm text-gray-600 leading-relaxed flex items-start gap-2">
                                        <CheckCircle2 size={13} className="text-[#7bb896] shrink-0 mt-1 stroke-[2.5]" />
                                        <span>
                                          {parts.length > 1 ? (
                                            <>
                                              <strong className="text-[#1e3f20] font-bold">{parts[0]}:</strong>
                                              <span>{parts.slice(1).join(':')}</span>
                                            </>
                                          ) : (
                                            item
                                          )}
                                        </span>
                                      </li>
                                    );
                                  })}
                                </ul>
                              );
                            } else if (p.type === 'warning') {
                              return (
                                <div key={pIdx} className="bg-red-50 text-red-900 border border-red-200/50 rounded-xl p-4 flex items-start gap-3 my-2">
                                  <AlertTriangle size={16} className="text-red-600 shrink-0 mt-0.5" />
                                  <p className="text-xs text-red-800 m-0 leading-relaxed">
                                    <strong className="font-extrabold uppercase text-[10px] tracking-wider block mb-1 text-red-900">Alerta de Responsabilidade:</strong>
                                    {p.text}
                                  </p>
                                </div>
                              );
                            } else if (p.type === 'tip') {
                              return (
                                <div key={pIdx} className="bg-amber-50 text-amber-900 border border-amber-200/50 rounded-xl p-4 flex items-start gap-3 my-2">
                                  <Award size={16} className="text-amber-600 shrink-0 mt-0.5" />
                                  <p className="text-xs text-amber-800 m-0 leading-relaxed">
                                    <strong className="font-extrabold uppercase text-[10px] tracking-wider block mb-1 text-amber-900">Recomendação Pedagógica:</strong>
                                    {p.text}
                                  </p>
                                </div>
                              );
                            } else if (p.type === 'info') {
                              return (
                                <div key={pIdx} className="bg-blue-50 text-blue-900 border border-blue-200/50 rounded-xl p-4 flex items-start gap-3 my-2">
                                  <Info size={16} className="text-blue-600 shrink-0 mt-0.5" />
                                  <p className="text-xs text-blue-800 m-0 leading-relaxed">
                                    <strong className="font-extrabold uppercase text-[10px] tracking-wider block mb-1 text-blue-900">Nota de Informação:</strong>
                                    {p.text}
                                  </p>
                                </div>
                              );
                            }
                            return null;
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* Verification stamp and call to action to specialists */}
          <div 
            onClick={() => setShowCertModal(true)}
            title="Ver Detalhes do Certificado Oficial"
            className="bg-[#FAF8F5] hover:bg-[#FAF5EF]/60 border border-gray-100 hover:border-[#7bb896]/30 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 transition-all duration-200 cursor-pointer group"
          >
            <div className="flex items-center gap-3 text-left">
              <div className="h-10 w-10 bg-[#1e3f20]/5 group-hover:bg-[#1e3f20]/10 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-250 hover:scale-115 active:scale-90">
                <FileSignature className="text-[#1e3f20]" size={20} />
              </div>
              <div className="space-y-0.5">
                <div className="font-bold text-xs text-[#1e3f20] group-hover:text-[#7bb896] transition-colors duration-200 flex items-center gap-1.5">
                  <span>Assinatura de Parceria</span>
                  <span className="text-[9px] font-mono bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider scale-95 opacity-85">Ativo</span>
                </div>
                <p className="text-[10px] text-gray-500 m-0 leading-tight">
                  Ao registar o seu perfil médico ou de apoio psicológico, declara aceitar integralmente estas condições. Clique para ver o certificado.
                </p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0" onClick={(e) => e.stopPropagation() /* Prevent modal expansion when downloading */}>
              <button 
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className={`bg-[#1e3f20] hover:bg-[#2a5937] text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 focus:outline-none ${isDownloading ? 'opacity-75 cursor-not-allowed' : ''}`}
              >
                {isDownloading ? (
                  <>
                    <span className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                    <span>A descarregar...</span>
                  </>
                ) : downloadSuccess ? (
                  <>
                    <CheckCircle2 size={13} className="text-amber-300" />
                    <span>Concluído!</span>
                  </>
                ) : (
                  <>
                    <Download size={13} />
                    <span>Descarregar PDF</span>
                  </>
                )}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* Absolute/Fixed Modal for Certificate Validation */}
      <AnimatePresence>
        {showCertModal && (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowCertModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            
            {/* Modal Box */}
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="relative w-full max-w-md bg-white border border-gray-100 rounded-3xl p-6 shadow-2xl space-y-6 text-left z-50"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 bg-[#1e3f20]/10 rounded-xl flex items-center justify-center text-[#1e3f20]">
                    <FileSignature size={20} />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-[#1e3f20] m-0 leading-tight">Certificado Digital de Integridade</h3>
                    <p className="text-[10.5px] text-gray-400 font-mono m-0">Registo LGPDP: Activo e Verificado</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowCertModal(false)}
                  className="text-gray-400 hover:text-gray-600 font-sans font-bold text-sm bg-gray-50 hover:bg-gray-100 rounded-full h-7 w-7 flex items-center justify-center cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                <div className="bg-[#FAF8F5] border border-gray-100 rounded-2xl p-4 space-y-3">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Plataforma</span>
                    <span className="font-bold text-[#1e3f20] font-sans">NeuroPais Angola</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Emissor de Assinatura</span>
                    <span className="font-bold text-[#1e3f20]">Octávio Queta, Diretor Geral</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-gray-400">Jurisdição de Dados</span>
                    <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-100 font-mono text-[9px]">
                      Lei 22/11 de Angola
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs border-t border-gray-100/60 pt-3">
                    <span className="text-gray-400">Validade Legal</span>
                    <span className="font-bold text-[#1e3f20] flex items-center gap-1.5">
                      <span className="h-2 w-2 bg-emerald-500 rounded-full animate-pulse" />
                      <span>Assinado Eletronicamente</span>
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[9px] font-extrabold text-gray-400 uppercase tracking-widest block m-0">Chave Criptográfica de Registo</label>
                  <div className="flex items-center gap-2 bg-[#FAF8F5] border border-gray-100 rounded-xl p-3">
                    <span className="font-mono text-[11px] text-gray-600 flex-grow select-all break-all">
                      NP-AO-2026-SECURE-LGPDP-858832771
                    </span>
                    <button
                      onClick={handleCopyCert}
                      className="text-gray-500 hover:text-[#1e3f20] bg-white hover:bg-gray-50 border border-gray-250 px-2.5 py-1 rounded-lg transition-colors cursor-pointer text-[10px] font-bold shrink-0"
                      title="Copiar Chave do Certificado"
                    >
                      {certCopied ? 'Copiado!' : 'Copiar'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => setShowCertModal(false)}
                  className="w-full bg-[#1e3f20] hover:bg-[#254d28] text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Fechar Certificação
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
