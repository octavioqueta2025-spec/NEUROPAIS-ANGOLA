/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Star, 
  Award, 
  ShieldCheck, 
  AlertCircle, 
  CheckCircle2, 
  Plus, 
  Sparkles, 
  Stethoscope, 
  MapPin, 
  Calendar,
  Lock,
  User,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SpecialistEvaluation } from '../types';
import { 
  fetchSpecialistEvaluationsAndSeed, 
  saveSpecialistEvaluationRaw, 
  auth 
} from '../lib/firebase';

interface SpecialistEvaluationsProps {
  onRefreshDirectory?: () => void;
}

export default function SpecialistEvaluations({ onRefreshDirectory }: SpecialistEvaluationsProps) {
  const [evaluations, setEvaluations] = useState<SpecialistEvaluation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    specialty: 'Pediatra do Desenvolvimento',
    licenseNumber: '',
    city: 'Luanda',
    rating: 5,
    endorsementType: 'Aval Pleno' as 'Aval de Conteúdo' | 'Aval Pleno' | 'Aval Comunitário',
    comment: ''
  });
  const [submissionSuccess, setSubmissionSuccess] = useState<boolean>(false);
  const [submittedEval, setSubmittedEval] = useState<SpecialistEvaluation | null>(null);

  const specialtiesList = [
    'Pediatra do Desenvolvimento',
    'Pediatra Geral',
    'Terapeuta da Fala',
    'Psicólogo Clínico Infantil',
    'Terapeuta Ocupacional',
    'Psicomotricista',
    'Neuropsicólogo Clínico',
    'Educador Especial',
    'Neuropediatra',
    'Outro Especialista Associado'
  ];

  const angolaProvinces = [
    'Luanda', 'Benguela', 'Huambo', 'Huíla', 'Cabinda', 'Cuanza Sul', 'Uíge', 'Malanje', 'Namibe', 'Outra Província'
  ];

  useEffect(() => {
    loadEvaluations();
  }, []);

  async function loadEvaluations() {
    try {
      setLoading(true);
      setError(null);
      // Fetches and seeds default evaluations if empty in Firestore
      const data = await fetchSpecialistEvaluationsAndSeed();
      setEvaluations(data);
    } catch (err: any) {
      console.error(err);
      setError('Não foi possível carregar as avaliações dos especialistas.');
    } finally {
      setLoading(false);
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleRatingChange = (rating: number) => {
    setFormData(prev => ({
      ...prev,
      rating
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.licenseNumber.trim() || !formData.comment.trim()) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const isUserAdmin = auth.currentUser?.email === 'octavio.queta2025@gmail.com';
      const newEval: SpecialistEvaluation = {
        id: `eval_${Date.now()}`,
        name: formData.name.trim(),
        specialty: formData.specialty,
        licenseNumber: formData.licenseNumber.trim(),
        city: formData.city,
        rating: formData.rating,
        endorsementType: formData.endorsementType,
        comment: formData.comment.trim(),
        createdAt: new Date().toISOString(),
        approved: isUserAdmin // auto-approves if submitted by main admin
      };

      await saveSpecialistEvaluationRaw(newEval);
      
      // Update local state temporarily
      if (newEval.approved) {
        setEvaluations(prev => [newEval, ...prev]);
      }
      
      setSubmittedEval(newEval);
      setSubmissionSuccess(true);
      
      // Reset form
      setFormData({
        name: '',
        specialty: 'Pediatra do Desenvolvimento',
        licenseNumber: '',
        city: 'Luanda',
        rating: 5,
        endorsementType: 'Aval Pleno',
        comment: ''
      });

      if (onRefreshDirectory) {
        onRefreshDirectory();
      }
    } catch (err) {
      console.error(err);
      alert('Erro ao enviar avaliação. Por favor tente novamente.');
    }
  };

  // Filter approved evaluations to display
  const approvedEvaluations = evaluations.filter(ev => ev.approved);

  // Compute average metrics
  const avgRating = approvedEvaluations.length > 0 
    ? (approvedEvaluations.reduce((sum, item) => sum + item.rating, 0) / approvedEvaluations.length).toFixed(1)
    : '5.0';

  const countPleno = approvedEvaluations.filter(ev => ev.endorsementType === 'Aval Pleno').length;
  const countConteudo = approvedEvaluations.filter(ev => ev.endorsementType === 'Aval de Conteúdo').length;
  const countComunitario = approvedEvaluations.filter(ev => ev.endorsementType === 'Aval Comunitário').length;

  return (
    <div className="space-y-8" id="specialist-evaluations-system">
      {/* Overview Dashboard Widget */}
      <div className="bg-gradient-to-b from-[#faf8f5] to-[#f4f1eb] border border-gray-100 rounded-3xl p-6 md:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          
          {/* Rating Summary */}
          <div className="lg:col-span-5 space-y-4 text-left lg:border-r lg:border-dashed lg:border-gray-200 lg:pr-8">
            <div className="flex items-center gap-2">
              <span className="bg-[#1e3f20]/10 text-[#1e3f20] text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                Selo de Confiança Científica
              </span>
              <span className="bg-amber-100 text-amber-800 text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full flex items-center gap-1">
                <ShieldCheck size={11} className="text-amber-600" />
                <span>Angola 2026</span>
              </span>
            </div>
            
            <div className="space-y-1">
              <h2 className="text-2xl md:text-3xl font-extrabold font-display text-[#1e3f20] m-0">
                Aval Clinar & Científico
              </h2>
              <p className="text-xs md:text-sm text-gray-500 leading-relaxed m-0">
                A fidedignidade dos manuais, guias pedagógicos e testes de desenvolvimento avaliados por médicos, terapeutas e psicólogos em território angolano.
              </p>
            </div>

            <div className="flex items-center gap-4 pt-2">
              <div className="text-4xl md:text-5xl font-black font-display text-[#1e3f20]">
                {avgRating}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-0.5 text-amber-500">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      size={16} 
                      className="fill-amber-500 stroke-amber-500" 
                    />
                  ))}
                </div>
                <p className="text-xs font-mono text-gray-400 m-0 font-bold">
                  Com base em {approvedEvaluations.length} {approvedEvaluations.length === 1 ? 'aval técnico ativo' : 'avals técnicos ativos'}
                </p>
              </div>
            </div>
          </div>

          {/* Core Endorsements Stats */}
          <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div className="bg-white p-4 rounded-2xl border border-gray-100/50 shadow-2xs space-y-1">
              <span className="text-xs font-mono font-bold text-emerald-700 block">Aval Pleno</span>
              <span className="text-2xl font-black text-[#1e3f20] block font-display">{countPleno}</span>
              <span className="text-[10px] text-gray-400 block leading-tight">Recomendação integral aos pacientes.</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100/50 shadow-2xs space-y-1">
              <span className="text-xs font-mono font-bold text-blue-700 block">Conteúdo</span>
              <span className="text-2xl font-black text-[#1e3f20] block font-display">{countConteudo}</span>
              <span className="text-[10px] text-gray-400 block leading-tight">Conteúdos validados clinicamente.</span>
            </div>
            <div className="bg-white p-4 rounded-2xl border border-gray-100/50 shadow-2xs space-y-1">
              <span className="text-xs font-mono font-bold text-amber-700 block">Comunitário</span>
              <span className="text-2xl font-black text-[#1e3f20] block font-display">{countComunitario}</span>
              <span className="text-[10px] text-gray-400 block leading-tight">Apoio social ativo e desmistificação.</span>
            </div>
          </div>

          {/* Submission Trigger */}
          <div className="lg:col-span-3 flex lg:justify-end">
            <button
              onClick={() => {
                setShowForm(!showForm);
                setSubmissionSuccess(false);
              }}
              className="w-full lg:w-auto bg-[#1e3f20] hover:bg-[#254f28] text-white text-xs font-bold uppercase tracking-wider px-5 py-4 rounded-2xl shadow hover:shadow-md transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus size={16} />
              <span>Dar Aval Técnico</span>
            </button>
          </div>

        </div>
      </div>

      {/* Form Section */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white border-2 border-[#1e3f20]/15 rounded-3xl p-6 md:p-8 text-left space-y-6"
            id="evaluation-submission-panel"
          >
            <div className="flex justify-between items-start">
              <div className="space-y-1">
                <span className="text-xs font-mono font-bold text-[#7bb896] uppercase tracking-wider flex items-center gap-1">
                  <Stethoscope size={12} />
                  <span>Área de Credenciação Médica / Terapêutica</span>
                </span>
                <h3 className="text-xl font-black text-[#1e3f20] font-display m-0">
                  Formulário Oficial de Aval Científico
                </h3>
                <p className="text-xs text-gray-400 m-0">
                  Apenas para especialistas registados nas respetivas Ordens ou Associações Profissionais em Angola.
                </p>
              </div>
              <button
                onClick={() => setShowForm(false)}
                className="text-gray-400 hover:text-gray-600 font-bold text-sm bg-gray-100 px-3 py-1.5 rounded-xl transition-colors cursor-pointer border-0"
              >
                Voltar
              </button>
            </div>

            {submissionSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-6 md:p-8 space-y-6"
                id="form-success-seal-feedback"
              >
                <div className="flex gap-4 items-start">
                  <div className="h-12 w-12 bg-emerald-100 rounded-2xl flex items-center justify-center text-emerald-700 shrink-0">
                    <CheckCircle2 size={24} className="stroke-[2.5]" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-lg font-bold text-[#1e3f20]">Aval Registado com Sucesso!</h4>
                    <p className="text-xs md:text-sm text-gray-600 leading-relaxed">
                      Lemos e agradecemos com profundo orgulho o seu contributo para a comunidade NeuroPais. 
                      {submittedEval?.approved ? (
                        <span> O seu aval já foi integrado e está visível publicamente no portal.</span>
                      ) : (
                        <span> A nossa equipa de moderação liderada por Octávio Queta procederá à validação da sua carteira de registo profissional <strong>({submittedEval?.licenseNumber})</strong> nas próximas horas para ativar o selo público.</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Simulated Certificate Graphic card */}
                <div className="bg-gradient-to-br from-[#1e3f20] via-[#152e17] to-[#0d1f10] text-[#FAF8F5] p-6 rounded-3xl shadow-lg border border-amber-500/20 max-w-xl mx-auto relative overflow-hidden">
                  <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none transform translate-x-8 translate-y-8">
                    <Award size={180} className="text-amber-400" />
                  </div>
                  <div className="space-y-4 relative z-10 text-center sm:text-left">
                    <div className="flex flex-col sm:flex-row justify-between items-center gap-2 border-b border-white/10 pb-3">
                      <span className="text-[9px] font-mono font-bold tracking-widest text-[#7bb896] uppercase">
                        Selo Digital de Aval Tecnico • NeuroPais Angola
                      </span>
                      <span className="text-[9px] font-mono text-amber-300 font-extrabold uppercase bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                        {submittedEval?.endorsementType}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h5 className="text-lg font-black tracking-tight text-white m-0">
                        {submittedEval?.name}
                      </h5>
                      <p className="text-xs text-gray-300 font-bold font-mono m-0">
                        {submittedEval?.specialty}
                      </p>
                      <p className="text-[10px] text-gray-400 font-mono m-0">
                        Registo Clínico: {submittedEval?.licenseNumber} | Província: {submittedEval?.city}
                      </p>
                    </div>

                    <p className="text-xs italic text-gray-300 leading-relaxed border-l-2 border-[#d5c0a3]/40 pl-3 m-0 py-0.5">
                      "{submittedEval?.comment}"
                    </p>

                    <div className="flex flex-col sm:flex-row justify-between items-center pt-3 border-t border-white/10 gap-2 text-[9px] text-[#7bb896] font-mono">
                      <span>Emitido em: {new Date(submittedEval?.createdAt || '').toLocaleDateString('pt-PT')}</span>
                      <span className="font-bold text-amber-300 shrink-0">CHAVE CERTIFICADO: NP-AVAL-{submittedEval?.id?.toUpperCase()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={() => setSubmissionSuccess(false)}
                    className="bg-[#1e3f20] hover:bg-[#254f28] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-xl transition-colors cursor-pointer border-0"
                  >
                    Dar Outro Aval
                  </button>
                </div>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Name */}
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-[#1e3f20] font-mono block">
                      Nome Profissional Completo <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <User size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        required
                        placeholder="Ex: Dra. Madalena de Oliveira"
                        className="w-full text-xs bg-gray-100 rounded-xl border-0 p-3 pl-10 text-gray-800 focus:bg-white focus:ring-1 focus:ring-[#1e3f20] transition-all"
                      />
                    </div>
                  </div>

                  {/* Specialty */}
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-[#1e3f20] font-mono block">
                      Especialidade Principal <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="specialty"
                      value={formData.specialty}
                      onChange={handleInputChange}
                      className="w-full text-xs bg-gray-100 rounded-xl border-0 p-3 text-gray-800 focus:bg-white focus:ring-1 focus:ring-[#1e3f20] transition-all h-[38px] cursor-pointer"
                    >
                      {specialtiesList.map(spec => (
                        <option key={spec} value={spec}>{spec}</option>
                      ))}
                    </select>
                  </div>

                  {/* License Number */}
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-[#1e3f20] font-mono block">
                      Cédula / Registo Profissional (OM / APS / etc) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Award size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        name="licenseNumber"
                        value={formData.licenseNumber}
                        onChange={handleInputChange}
                        required
                        placeholder="Ex: OM-AO/2026-880"
                        className="w-full text-xs bg-gray-100 rounded-xl border-0 p-3 pl-10 text-gray-800 focus:bg-white focus:ring-1 focus:ring-[#1e3f20] transition-all"
                      />
                    </div>
                  </div>

                  {/* Province */}
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-[#1e3f20] font-mono block">
                      Província de Atuação Principal <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full text-xs bg-gray-100 rounded-xl border-0 p-3 text-gray-800 focus:bg-white focus:ring-1 focus:ring-[#1e3f20] transition-all h-[38px] cursor-pointer"
                    >
                      {angolaProvinces.map(prov => (
                        <option key={prov} value={prov}>{prov}</option>
                      ))}
                    </select>
                  </div>

                  {/* Endorsement Type */}
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-[#1e3f20] font-mono block">
                      Nível de Aval Pretendido <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="endorsementType"
                      value={formData.endorsementType}
                      onChange={handleInputChange}
                      className="w-full text-xs bg-gray-100 rounded-xl border-0 p-3 text-gray-800 focus:bg-white focus:ring-1 focus:ring-[#1e3f20] transition-all h-[38px] cursor-pointer"
                    >
                      <option value="Aval Pleno">Aval Pleno - Apoio global e recomendação a pacientes</option>
                      <option value="Aval de Conteúdo">Aval de Conteúdo - Validação dos artigos e roteiros</option>
                      <option value="Aval Comunitário">Aval Comunitário - Apoio e sensibilização social</option>
                    </select>
                  </div>

                  {/* Star Rating */}
                  <div className="space-y-1 text-left">
                    <label className="text-xs font-bold text-[#1e3f20] font-mono block">
                      Classificação do Portal (Estrelas)
                    </label>
                    <div className="flex items-center gap-2 h-[38px]">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleRatingChange(star)}
                          className="text-amber-400 hover:scale-110 active:scale-95 transition-transform bg-transparent border-0 p-0 cursor-pointer"
                        >
                          <Star
                            size={20}
                            className={star <= formData.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-300'}
                          />
                        </button>
                      ))}
                      <span className="text-xs font-mono font-bold text-[#1e3f20] ml-2">({formData.rating} de 5)</span>
                    </div>
                  </div>
                </div>

                {/* Comment */}
                <div className="space-y-1 text-left">
                  <label className="text-xs font-bold text-[#1e3f20] font-mono block">
                    Parecer Técnico / Avaliação do Portal <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="comment"
                    value={formData.comment}
                    onChange={handleInputChange}
                    required
                    rows={4}
                    placeholder="Descreva detalhadamente a sua validação, apoio científico ou importância do NeuroPais Angola para as famílias..."
                    className="w-full text-xs bg-gray-100 rounded-xl border-0 p-3 text-gray-800 focus:bg-white focus:ring-1 focus:ring-[#1e3f20] transition-all"
                  ></textarea>
                </div>

                {/* GDPR Note */}
                <div className="bg-[#FAF5EF] text-gray-600 px-3 py-2.5 rounded-xl text-[11px] flex gap-2 items-start opacity-90 leading-relaxed border border-[#d5c0a3]/20">
                  <Info size={14} className="text-[#d5c0a3] shrink-0 mt-0.5" />
                  <p className="m-0">
                    <strong>Tratamento Seguro de Dados de Saúde:</strong> Ao submeter, consente na publicação do seu nome e registo clínico profissional para fins de transparência pedagógica, em integral cumprimento com os termos e limites da Lei n.º 22/11 de Proteção de Dados Pessoais de Angola.
                  </p>
                </div>

                {/* Action button */}
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-[#1e3f20] font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-2xl shadow hover:shadow-md transition-all cursor-pointer active:scale-95 border border-amber-300/10 flex items-center gap-2"
                  >
                    <ShieldCheck size={14} />
                    <span>Autenticar & Submeter Aval Técnico</span>
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Evaluations List Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <h3 className="text-base font-bold text-[#1e3f20] font-display m-0">
            Avals Técnicos Ativos da nossa Comunidade Científica
          </h3>
          <span className="text-xs font-mono font-bold text-gray-400">
            {approvedEvaluations.length} {approvedEvaluations.length === 1 ? 'Endosso' : 'Endossos'}
          </span>
        </div>

        {loading ? (
          <div className="text-center py-12 space-y-2">
            <div className="animate-spin h-6 w-6 border-2 border-[#1e3f20] border-t-transparent rounded-full mx-auto"></div>
            <p className="text-xs font-mono text-gray-400">A carregar avals científicos de Angola...</p>
          </div>
        ) : approvedEvaluations.length === 0 ? (
          <div className="text-center py-10 bg-gray-50 rounded-2xl border border-gray-100">
            <AlertCircle size={32} className="mx-auto text-gray-300 mb-2 stroke-[1.5]" />
            <p className="text-sm text-gray-500 font-bold m-0">Nenhum aval ativo no momento.</p>
            <p className="text-xs text-gray-400 mt-1 max-w-sm mx-auto">
              Seja o primeiro a dar o seu suporte profissional ao portal NeuroPais.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="specialist-evaluations-grid">
            {approvedEvaluations.map((ev) => (
              <div 
                key={ev.id}
                className="bg-white p-6 rounded-2xl border border-gray-100 shadow-3xs flex flex-col justify-between hover:shadow-sm hover:border-gray-200/80 transition-all duration-300 relative overflow-hidden"
              >
                {/* Visual Ribbon badge in corner depending on endorsement type */}
                <div className="absolute top-0 right-0">
                  <span className={`text-[7.5px] font-mono font-black uppercase tracking-widest px-3 py-1 rounded-bl-xl border-l border-b ${
                    ev.endorsementType === 'Aval Pleno' 
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                      : ev.endorsementType === 'Aval de Conteúdo'
                        ? 'bg-blue-50 text-blue-800 border-blue-100'
                        : 'bg-amber-50 text-amber-800 border-amber-100'
                  }`}>
                    {ev.endorsementType}
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Rating Stars */}
                  <div className="flex items-center gap-1">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star 
                          key={star} 
                          size={12} 
                          className={star <= ev.rating ? 'fill-amber-400 text-amber-400' : 'text-gray-200'} 
                        />
                      ))}
                    </div>
                    <span className="text-[10px] text-gray-400 font-mono">
                      • {new Date(ev.createdAt).toLocaleDateString('pt-PT')}
                    </span>
                  </div>

                  <p className="text-gray-600 italic text-xs md:text-sm leading-relaxed text-left m-0">
                    "{ev.comment}"
                  </p>
                </div>

                {/* Profile card of Specialist */}
                <div className="flex items-center gap-3 mt-6 pt-4 border-t border-gray-50 text-left">
                  <div className="h-9 w-9 bg-gradient-to-br from-[#7bb896]/15 to-[#1e3f20]/10 rounded-full flex items-center justify-center font-bold text-[#1e3f20] text-sm shadow-2xs">
                    {ev.name[0]}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-[#1e3f20] text-xs md:text-sm m-0">{ev.name}</h4>
                      <ShieldCheck size={13} className="text-emerald-600 fill-emerald-100" />
                    </div>
                    <p className="text-[10px] text-gray-500 m-0 leading-none">
                      {ev.specialty} • <span className="font-semibold text-gray-400">{ev.city}</span>
                    </p>
                    <p className="text-[9px] text-[#7bb896] font-mono m-0 font-bold leading-none">
                      Registo: {ev.licenseNumber}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Trust Seal Banner */}
      <div className="bg-[#1e3f20]/5 border border-[#1e3f20]/10 p-5 rounded-3xl flex flex-col sm:flex-row items-center gap-4 text-left">
        <div className="h-12 w-12 bg-[#1e3f20]/10 rounded-2xl flex items-center justify-center text-[#1e3f20] shrink-0 font-display">
          <ShieldCheck size={24} className="stroke-[2]" />
        </div>
        <div className="space-y-0.5">
          <p className="text-xs md:text-sm font-bold text-[#1e3f20] m-0">
            Validação Cidadã e Isenção de Propaganda Médica
          </p>
          <p className="text-[11px] md:text-xs text-gray-500 leading-relaxed m-0">
            Todas as inscrições estão rigorosamente em consonância com o Código de Ética de Angola. Rejeitamos qualquer comissão ou promoção comercial oculta. O "Aval" representa carinho, transparência pedagógica e suporte comunitário sem fins lucrativos.
          </p>
        </div>
      </div>
    </div>
  );
}
