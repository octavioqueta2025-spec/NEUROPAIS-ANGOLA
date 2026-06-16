/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Search,
  Sparkles,
  Baby,
  Smile,
  BookOpen,
  Award,
  Clock,
  Heart,
  Plus,
  Trash2,
  Info,
  ChevronDown,
  ChevronUp,
  Compass,
  ArrowRight,
  Music,
  Boxes,
  Layers,
  RotateCcw,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { PlayActivity } from '../types';
import { PLAY_ACTIVITIES_DATA } from '../data';

const MATERIAL_CARDS = [
  { id: 'Carica', name: 'Caricas (Tampinhas)', desc: 'Movimento de pinça fina e contagem física.', icon: Award, color: 'bg-amber-50 group-hover:bg-amber-100 border-amber-200 text-amber-700' },
  { id: 'Lata', name: 'Latas de Metal', desc: 'Batuques sonoros, telefonia vibratória, empilhar.', icon: Music, color: 'bg-emerald-50 group-hover:bg-emerald-100 border-emerald-200 text-emerald-700' },
  { id: 'Barro', name: 'Barro / Argila', desc: 'Força de preensão manual, modelação e tacto rústico.', icon: Boxes, color: 'bg-amber-50 group-hover:bg-amber-100 border-amber-200 text-amber-800' },
  { id: 'Garrafa', name: 'Garrafas Plásticas', desc: 'Chocalhos, estimulação visual fono-auditiva lenta.', icon: Sparkles, color: 'bg-blue-50 group-hover:bg-blue-100 border-blue-200 text-blue-700' },
  { id: 'Pano', name: 'Panos Samakaka', desc: 'Histórias visuais de alto contraste, faz-de-conta.', icon: Heart, color: 'bg-red-50 group-hover:bg-red-100 border-red-200 text-red-700' },
  { id: 'Saco', name: 'Sacos de Serapilheira', desc: 'Salto e equilíbrio motor global no quintal.', icon: Layers, color: 'bg-orange-50 group-hover:bg-orange-100 border-orange-200 text-orange-700' },
  { id: 'Semente', name: 'Sementes / Grãos', desc: 'Foco pinça, transferência em canecas e potes.', icon: Compass, color: 'bg-yellow-50 group-hover:bg-yellow-100 border-yellow-100 text-yellow-800' }
];

export default function PlayGuide() {
  // Persistence state
  const [activities, setActivities] = useState<PlayActivity[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [ageFilter, setAgeFilter] = useState<'all' | 'bebes' | 'primeira_infancia' | 'pre_escolar'>('all');
  const [areaFilter, setAreaFilter] = useState<'all' | 'linguagem' | 'socializacao' | 'sensorial' | 'motor'>('all');
  const [selectedMaterial, setSelectedMaterial] = useState<string | null>(null);

  // Form submission state
  const [showForm, setShowForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Form fields
  const [formTitle, setFormTitle] = useState('');
  const [formAgeGroup, setFormAgeGroup] = useState<'bebes' | 'primeira_infancia' | 'pre_escolar'>('bebes');
  const [formArea, setFormArea] = useState<'linguagem' | 'socializacao' | 'sensorial' | 'motor'>('linguagem');
  const [formResources, setFormResources] = useState('');
  const [formDifficulty, setFormDifficulty] = useState<'Fácil' | 'Médio' | 'Avançado'>('Fácil');
  const [formDuration, setFormDuration] = useState('15 min');
  const [formGoal, setFormGoal] = useState('');
  const [formSteps, setFormSteps] = useState('');
  const [formInclusiveTips, setFormInclusiveTips] = useState('');
  const [formLocalHeritage, setFormLocalHeritage] = useState('');

  // Initial load combining static & state
  useEffect(() => {
    const saved = localStorage.getItem('neuropais_user_brincadeiras');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as PlayActivity[];
        setActivities([...PLAY_ACTIVITIES_DATA, ...parsed]);
      } catch (e) {
        setActivities(PLAY_ACTIVITIES_DATA);
      }
    } else {
      setActivities(PLAY_ACTIVITIES_DATA);
    }
  }, []);

  const handleToggleMaterial = (matId: string) => {
    if (selectedMaterial === matId) {
      setSelectedMaterial(null);
    } else {
      setSelectedMaterial(matId);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setAgeFilter('all');
    setAreaFilter('all');
    setSelectedMaterial(null);
  };

  const handleDeleteActivity = (id: string) => {
    // Only allow deleting user creations
    if (!id.startsWith('user-')) return;
    
    const saved = localStorage.getItem('neuropais_user_brincadeiras');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as PlayActivity[];
        const filtered = parsed.filter(act => act.id !== id);
        localStorage.setItem('neuropais_user_brincadeiras', JSON.stringify(filtered));
        setActivities([...PLAY_ACTIVITIES_DATA, ...filtered]);
        if (expandedId === id) setExpandedId(null);
        
        setSuccessMsg('Brincadeira eliminada com sucesso!');
        setTimeout(() => setSuccessMsg(null), 3500);
      } catch (e) {}
    }
  };

  const handleSubmitPlay = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Basic Validation
    if (!formTitle.trim() || !formGoal.trim() || !formSteps.trim() || !formResources.trim()) {
      setErrorMsg('Por favor, preencha todos os campos obrigatórios (*).');
      return;
    }

    const resourcesArray = formResources
      .split(',')
      .map(r => r.trim())
      .filter(r => r.length > 0);

    const stepsArray = formSteps
      .split('\n')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    const areaLabelMap = {
      linguagem: 'Comunicação & Linguagem',
      socializacao: 'Interação Social & Regras',
      sensorial: 'Regulação Sensorial',
      motor: 'Coordenação Motora'
    };

    const newActivity: PlayActivity = {
      id: `user-${Date.now()}`,
      title: formTitle.trim(),
      ageGroup: formAgeGroup,
      developmentArea: formArea,
      areaLabel: areaLabelMap[formArea],
      resources: resourcesArray.length > 0 ? resourcesArray : ['Recursos do Quintal'],
      difficulty: formDifficulty,
      duration: formDuration.trim() || '15 min',
      goal: formGoal.trim(),
      steps: stepsArray.length > 0 ? stepsArray : ['Aproveitar e interagir em conjunto.'],
      inclusiveTips: formInclusiveTips.trim() || 'Dê destaque ao afeto, respeitando o ritmo e sensibilidade da criança.',
      localHeritage: formLocalHeritage.trim() || 'Criada com carinho na comunidade NeuroPais.'
    };

    try {
      const saved = localStorage.getItem('neuropais_user_brincadeiras');
      let currentSaved: PlayActivity[] = [];
      if (saved) {
        currentSaved = JSON.parse(saved) as PlayActivity[];
      }
      const updatedList = [...currentSaved, newActivity];
      localStorage.setItem('neuropais_user_brincadeiras', JSON.stringify(updatedList));

      setActivities([...PLAY_ACTIVITIES_DATA, ...updatedList]);
      setSuccessMsg('A sua proposta de brincadeira foi adicionada com sucesso e está visível na lista!');
      setShowForm(false);
      
      // Reset form fields
      setFormTitle('');
      setFormGoal('');
      setFormSteps('');
      setFormResources('');
      setFormInclusiveTips('');
      setFormLocalHeritage('');
      setFormDifficulty('Fácil');
      setFormDuration('15 min');

      // Scroll to the bottom or games list
      setTimeout(() => {
        setSuccessMsg(null);
        const el = document.getElementById('brincadeiras-lista-container');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 5000);

    } catch (e) {
      setErrorMsg('Ocorreu um erro ao guardar a sua brincadeira no arquivo local.');
    }
  };

  // Advanced Filtering logic
  const filteredActivities = activities.filter(activity => {
    // Search query match
    const matchesSearch = 
      activity.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.goal.toLowerCase().includes(searchQuery.toLowerCase()) ||
      activity.resources.some(r => r.toLowerCase().includes(searchQuery.toLowerCase()));

    // Age Group match
    const matchesAge = ageFilter === 'all' || activity.ageGroup === ageFilter;

    // Stimulation Area match
    const matchesArea = areaFilter === 'all' || activity.developmentArea === areaFilter;

    // Material tag match
    let matchesMaterial = true;
    if (selectedMaterial) {
      const query = selectedMaterial.toLowerCase();
      matchesMaterial = 
        activity.resources.some(r => r.toLowerCase().includes(query)) ||
        activity.title.toLowerCase().includes(query);
    }

    return matchesSearch && matchesAge && matchesArea && matchesMaterial;
  });

  return (
    <div className="space-y-12 pb-16">
      {/* Play Guide Hero Banner Section */}
      <section className="bg-gradient-to-br from-[#1e3f20] via-[#2a5232] to-[#1e3f20] text-white rounded-3xl p-6 md:p-12 relative overflow-hidden border border-[#1e3f20]/30 shadow-md">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#7bb896]/15 rounded-full blur-3xl pointer-events-none -mr-16 -mt-16"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#FAF5EF]/5 rounded-full blur-2xl pointer-events-none -ml-16 -mb-16"></div>
        
        <div className="relative z-10 max-w-3xl space-y-5">
          <span className="inline-flex bg-[#7bb896] text-white text-[10px] font-mono font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm">
            Estimulação Neuro-Inclusiva Ativa
          </span>
          <h1 className="text-3xl md:text-5xl font-bold font-display leading-[1.1] tracking-tight">
            Guia de Brincadeiras Angolanas
          </h1>
          <p className="text-sm md:text-base text-[#E1ECE5] leading-relaxed">
            Transforme o seu quintal e as rotinas familiares num espaço estimulante e acolhedor. Descubra como usar materiais tradicionais, recicláveis e de custo zero (latas, caricas, barro e água) para desenvolver a fala, coordenação motora e bem-estar sensorial do seu filho.
          </p>
          <div className="flex flex-wrap gap-4 pt-1">
            <button
              onClick={() => {
                setShowForm(true);
                setTimeout(() => {
                  const el = document.getElementById('sugerir-form-container');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }, 100);
              }}
              className="bg-[#d5c0a3] hover:bg-[#cdaf8a] text-[#1e3f20] font-extrabold px-5 py-3 rounded-xl text-xs md:text-sm flex items-center gap-2 transition-all shadow-sm active:scale-95"
            >
              <Plus size={16} className="stroke-[2.5]" />
              <span>Sugerir Nova Brincadeira</span>
            </button>
            <a
              href="#materiais-seccao"
              className="bg-white/10 hover:bg-white/15 text-white border border-white/20 font-bold px-5 py-3 rounded-xl text-xs md:text-sm flex items-center gap-1.5 transition-colors"
            >
              <span>Explorar Materiais Locais</span>
              <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>

      {/* Materials Explorer Section */}
      <section id="materiais-seccao" className="space-y-6">
        <div className="text-center md:text-left space-y-1.5 max-w-2xl">
          <span className="text-xs font-mono font-extrabold text-[#7bb896] uppercase tracking-widest">
            Pedagogia de Recursos Reduzidos
          </span>
          <h2 className="text-2xl md:text-3xl font-bold text-[#1e3f20] font-display">
            Explorar Recursos do Nosso Dia-a-dia
          </h2>
          <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
            Clique num dos materiais angolanos típicos abaixo para filtrar instantaneamente os jogos e propostas de estimulação que aproveitam essa riqueza caseira!
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {MATERIAL_CARDS.map((mat) => {
            const Icon = mat.icon;
            const isSelected = selectedMaterial === mat.id;
            return (
              <button
                key={mat.id}
                onClick={() => handleToggleMaterial(mat.id)}
                className={`group border rounded-2xl p-4 text-left flex flex-col justify-between transition-all duration-300 select-none cursor-pointer ${
                  isSelected 
                    ? 'border-[#1e3f20] bg-[#1e3f20] text-white shadow-md -translate-y-1' 
                    : 'border-[#EBE6DD] bg-white text-gray-700 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  <div className={`h-10 w-10 rounded-xl border flex items-center justify-center transition-colors ${
                    isSelected ? 'bg-white/10 border-white/10 text-white' : mat.color
                  }`}>
                    <Icon size={20} className="stroke-[1.8]" />
                  </div>
                  <h3 className={`text-sm font-bold font-display ${isSelected ? 'text-white' : 'text-[#1e3f20]'}`}>
                    {mat.name}
                  </h3>
                </div>
                <p className={`text-[11px] mt-2 leading-relaxed transition-colors ${
                  isSelected ? 'text-white/80' : 'text-gray-400 group-hover:text-gray-500'
                }`}>
                  {mat.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Filter Toolbar */}
      <section className="bg-white rounded-2xl border border-[#EBE6DD] p-5 shadow-sm space-y-5" id="brincadeiras-lista-container">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          
          {/* Search Box */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Pesquisar por brincadeira, material, palavra-chave..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-gray-50 hover:bg-gray-100/60 focus:bg-white rounded-xl border border-gray-200 focus:border-[#1e3f20] text-sm text-gray-800 outline-none transition-all placeholder:text-gray-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Age Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-gray-400 uppercase font-bold">Idade:</span>
              <div className="inline-flex bg-gray-100 p-1 rounded-xl border border-gray-200">
                <button
                  onClick={() => setAgeFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    ageFilter === 'all' ? 'bg-[#1e3f20] text-white shadow-xs' : 'text-gray-600 hover:text-[#1e3f20]'
                  }`}
                >
                  Todas
                </button>
                <button
                  onClick={() => setAgeFilter('bebes')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1 ${
                    ageFilter === 'bebes' ? 'bg-[#1e3f20] text-white shadow-xs' : 'text-gray-600 hover:text-[#1e3f20]'
                  }`}
                >
                  <Baby size={12} />
                  <span>Bebés</span>
                </button>
                <button
                  onClick={() => setAgeFilter('primeira_infancia')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1 ${
                    ageFilter === 'primeira_infancia' ? 'bg-[#1e3f20] text-white shadow-xs' : 'text-gray-600 hover:text-[#1e3f20]'
                  }`}
                >
                  <Smile size={12} />
                  <span>2-3 Anos</span>
                </button>
                <button
                  onClick={() => setAgeFilter('pre_escolar')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors flex items-center gap-1 ${
                    ageFilter === 'pre_escolar' ? 'bg-[#1e3f20] text-white shadow-xs' : 'text-gray-600 hover:text-[#1e3f20]'
                  }`}
                >
                  <BookOpen size={12} />
                  <span>4-5 Anos</span>
                </button>
              </div>
            </div>

            {/* Area Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-mono text-gray-400 uppercase font-bold">Foco:</span>
              <select
                value={areaFilter}
                onChange={(e) => setAreaFilter(e.target.value as any)}
                className="bg-gray-100 hover:bg-gray-200/80 border border-gray-200 text-xs font-semibold text-gray-700 py-1.5 px-3 rounded-xl outline-none cursor-pointer transition-colors"
                id="area-filter-select"
              >
                <option value="all">Todas as Áreas</option>
                <option value="linguagem">Comunicação e Fala</option>
                <option value="socializacao">Interação & Socialização</option>
                <option value="sensorial">Regulação Sensorial</option>
                <option value="motor">Coordenação Motora</option>
              </select>
            </div>

            {/* Clear Filters Button (Visible only if filter active) */}
            {(searchQuery || ageFilter !== 'all' || areaFilter !== 'all' || selectedMaterial) && (
              <button
                onClick={handleResetFilters}
                className="bg-gray-100 hover:bg-red-50 text-gray-500 hover:text-red-700 p-2 rounded-xl transition-all font-semibold flex items-center gap-1.5 text-xs cursor-pointer active:scale-95 border border-gray-200 hover:border-red-200"
                title="Limpar todos os filtros"
              >
                <RotateCcw size={14} />
                <span className="hidden sm:inline">Limpar</span>
              </button>
            )}
          </div>
        </div>

        {/* Selected custom material state indicator in toolbar */}
        {selectedMaterial && (
          <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
            <span className="text-xs text-gray-400 font-sans">
              Filtrado pelo material:
            </span>
            <span className="inline-flex items-center gap-1.5 bg-[#1e3f20]/10 text-[#1e3f20] text-xs font-bold px-3 py-1 rounded-full">
              <span>{MATERIAL_CARDS.find(m => m.id === selectedMaterial)?.name || selectedMaterial}</span>
              <button 
                onClick={() => setSelectedMaterial(null)} 
                className="hover:bg-red-100 rounded-full h-4 w-4 flex items-center justify-center text-[#1e3f20] font-sans text-[10px] cursor-pointer"
              >
                ×
              </button>
            </span>
          </div>
        )}
      </section>

      {/* Success/Error localized alerts */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-start gap-3 shadow-xs"
          >
            <CheckCircle2 className="text-[#107c41] shrink-0 mt-0.5" size={18} />
            <div>
              <p className="text-sm font-bold text-[#107c41]">{successMsg}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Games list layout - Grid list of Play activities */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <p className="text-xs text-gray-400 font-mono">
            A mostrar <strong>{filteredActivities.length}</strong> de {activities.length} brincadeiras
          </p>
        </div>

        {filteredActivities.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#EBE6DD] p-12 text-center space-y-4 max-w-lg mx-auto">
            <div className="h-16 w-16 bg-[#FAF5EF] rounded-full text-amber-600 flex items-center justify-center mx-auto border border-[#d5c0a3]/20">
              <AlertCircle size={32} />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-bold font-display text-[#1e3f20]">Nenhuma Brincadeira Encontrada</h3>
              <p className="text-xs text-gray-500 leading-relaxed">
                Não existem jogos que atendam exatamente aos filtros selecionados. Experimente limpar ou alargar os filtros para voltar a ver todas as sugestões.
              </p>
            </div>
            <button
              onClick={handleResetFilters}
              className="bg-[#1e3f20] hover:bg-[#2c5332] text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 transition-colors mx-auto cursor-pointer"
            >
              <RotateCcw size={14} />
              <span>Ver Todas as Brincadeiras</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredActivities.map((act) => {
              const isExpanded = expandedId === act.id;
              const isUserCreation = act.id.startsWith('user-');
              
              const ageLabelMap = {
                bebes: 'Bebé (12-24 meses)',
                primeira_infancia: 'Infância (2-3 Anos)',
                pre_escolar: 'Pré-Escolar (4-5 Anos)'
              };

              const difficultyColor = 
                act.difficulty === 'Fácil' 
                  ? 'bg-emerald-50 text-emerald-700' 
                  : act.difficulty === 'Médio' 
                    ? 'bg-amber-50 text-amber-700' 
                    : 'bg-rose-50 text-rose-700';

              return (
                <div
                  key={act.id}
                  id={`play-card-${act.id}`}
                  className={`bg-white border rounded-3xl p-6 transition-all duration-300 flex flex-col justify-between ${
                    isExpanded 
                      ? 'border-[#1e3f20] ring-1 ring-[#1e3f20] md:col-span-2 shadow-md' 
                      : 'border-[#EBE6DD] hover:border-gray-300 hover:shadow-xs'
                  }`}
                >
                  <div className="space-y-4">
                    {/* Upper Category Badges Bar */}
                    <div className="flex flex-wrap gap-2 items-center justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="bg-[#FAF5EF] text-[#d5c0a3] border border-[#d5c0a3]/20 text-[10px] font-mono font-extrabold uppercase px-2.5 py-0.5 rounded-full">
                          {act.areaLabel}
                        </span>
                        <span className="bg-gray-100 text-gray-500 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md">
                          {ageLabelMap[act.ageGroup]}
                        </span>
                        {isUserCreation && (
                          <span className="bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-md">
                            Contribuição dos Pais
                          </span>
                        )}
                      </div>

                      {isUserCreation && (
                        <button
                          onClick={() => handleDeleteActivity(act.id)}
                          className="hover:bg-red-50 text-gray-400 hover:text-red-600 p-1.5 rounded-lg transition-colors cursor-pointer"
                          title="Eliminar esta proposta"
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>

                    {/* Title and Short info summary row */}
                    <div className="space-y-1">
                      <h3 className="text-xl font-bold font-display text-[#1e3f20]">
                        {act.title}
                      </h3>
                      <p className="text-xs text-gray-500 leading-relaxed italic">
                        🎯 <strong>Objetivo Geral:</strong> {act.goal}
                      </p>
                    </div>

                    {/* Quick Metadata row */}
                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 bg-gray-50/50 p-3 rounded-xl border border-gray-100">
                      <div className="space-y-0.5">
                        <span className="block text-[10px] font-mono uppercase text-gray-400">Dificuldade:</span>
                        <span className={`inline-block font-extrabold px-1.5 py-0.5 rounded-sm text-[10px] uppercase ${difficultyColor}`}>
                          {act.difficulty}
                        </span>
                      </div>
                      <div className="space-y-0.5">
                        <span className="block text-[10px] font-mono uppercase text-gray-400">Duração Média:</span>
                        <span className="font-semibold text-gray-700 flex items-center gap-1">
                          <Clock size={12} />
                          {act.duration}
                        </span>
                      </div>
                    </div>

                    {/* Resources list bar */}
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-mono text-gray-400 uppercase font-bold block">
                        🛠️ Recursos Necessários (Locais):
                      </span>
                      <div className="flex flex-wrap gap-1">
                        {act.resources.map((res, i) => (
                          <span
                            key={i}
                            className="bg-[#1e3f20]/5 border border-[#1e3f20]/10 text-xs font-medium text-gray-700 px-2.5 py-1 rounded-lg"
                          >
                            {res}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Expanded details container */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="pt-4 mt-4 border-t border-gray-100 space-y-6 overflow-hidden"
                        >
                          {/* Step-by-Step Instructions */}
                          <div className="space-y-3">
                            <h4 className="text-sm font-extrabold text-[#1e3f20] font-mono uppercase tracking-wider flex items-center gap-1.5">
                              <span>📝 Como Brincar (Passo a Passo)</span>
                            </h4>
                            <ol className="space-y-2.5">
                              {act.steps.map((step, idx) => (
                                <li key={idx} className="flex gap-3 text-xs md:text-sm text-gray-600 leading-relaxed items-start">
                                  <span className="h-5 w-5 bg-[#1e3f20] text-white text-[10px] font-mono font-bold rounded-full flex items-center justify-center shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                          </div>

                          {/* Inclusive Adaptation advice boxes */}
                          <div className="bg-amber-50 rounded-2xl p-4 md:p-5 border border-amber-200/50 space-y-2.5">
                            <h4 className="text-xs md:text-sm font-extrabold text-[#7c5e10] font-mono uppercase tracking-wider flex items-center gap-1.5">
                              <Sparkles size={16} />
                              <span>Apoio Inclusivo & Adaptação Neurodiversa</span>
                            </h4>
                            <p className="text-xs md:text-sm text-amber-900 leading-relaxed">
                              {act.inclusiveTips}
                            </p>
                          </div>

                          {/* Angolan Heritage context information */}
                          <div className="bg-[#FAF5EF] rounded-2xl p-4 md:p-5 border border-[#d5c0a3]/20 space-y-1.5">
                            <h4 className="text-xs font-bold text-[#1e3f20] font-display flex items-center gap-1">
                              <span>🌍 Raízes de Angola & Valor Cultural</span>
                            </h4>
                            <p className="text-xs text-gray-600 leading-relaxed italic">
                              {act.localHeritage}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Toggle button */}
                  <div className="pt-5 mt-5 border-t border-gray-50 flex items-center justify-between">
                    <button
                      onClick={() => setExpandedId(isExpanded ? null : act.id)}
                      className={`w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                        isExpanded
                          ? 'bg-gray-100 text-gray-600 hover:bg-gray-200/80'
                          : 'bg-[#1e3f20] text-white hover:bg-[#2c5332]'
                      }`}
                    >
                      <span>{isExpanded ? 'Recolher Detalhes' : 'Ver Guia Completo'}</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Persistent Suggestion form section designed for parents to contribute */}
      <section id="sugerir-form-container" className="bg-[#FAF8F5] border border-[#EBE6DD] rounded-3xl p-6 md:p-10 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div className="space-y-1 max-w-xl">
            <h2 className="text-xl md:text-2xl font-bold text-[#1e3f20] font-display">
              A sua família tem uma brincadeira criativa?
            </h2>
            <p className="text-xs md:text-sm text-gray-500 leading-relaxed">
              Partilhe propostas de estimulação infantis com recursos do quintal. Outros pais angolanos poderão inspirar-se na sua criatividade comunitária!
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer ${
              showForm 
                ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                : 'bg-[#1e3f20] text-white hover:bg-[#2c5332]'
            }`}
          >
            <span>{showForm ? 'Fechar Formulário' : 'Criar Brincadeira'}</span>
            {showForm ? <ChevronUp size={14} /> : <Plus size={14} />}
          </button>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmitPlay}
              className="space-y-6 pt-5 border-t border-[#EBE6DD] overflow-hidden"
            >
              {errorMsg && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-700 font-sans">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <p>{errorMsg}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Activity title */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                    Título da Brincadeira <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="Ex: Pegadas na Areia Macia"
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs md:text-sm text-gray-800"
                  />
                </div>

                {/* Combined Target Age and Areas row */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                      Faixa Etária <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formAgeGroup}
                      onChange={(e) => setFormAgeGroup(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs cursor-pointer text-gray-700 font-semibold"
                    >
                      <option value="bebes">Bebés (12-24 meses)</option>
                      <option value="primeira_infancia">Infância (2-3 Anos)</option>
                      <option value="pre_escolar">Pré-Escolar (4-5 Anos)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                      Área Foco <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formArea}
                      onChange={(e) => setFormArea(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs cursor-pointer text-gray-700 font-semibold"
                    >
                      <option value="linguagem">Fala & Linguagem</option>
                      <option value="socializacao">Interação & Social</option>
                      <option value="sensorial">Regulação Sensorial</option>
                      <option value="motor">Desenvolvimento Motor</option>
                    </select>
                  </div>
                </div>

                {/* Resources of the activity list */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                    Recursos / Materiais Necessários <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formResources}
                    onChange={(e) => setFormResources(e.target.value)}
                    placeholder="Separe por vírgulas, ex: Caricas, bacia com água, garrafa vazia"
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs md:text-sm text-gray-800"
                  />
                  <p className="text-[10px] text-gray-400">
                    Sugira materiais locais, fáceis de adquirir no subúrbio ou feiras livres de Angola.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                      Dificuldade
                    </label>
                    <select
                      value={formDifficulty}
                      onChange={(e) => setFormDifficulty(e.target.value as any)}
                      className="w-full px-3 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs cursor-pointer text-gray-700 font-semibold"
                    >
                      <option value="Fácil">Fácil</option>
                      <option value="Médio">Médio (Aconselhado)</option>
                      <option value="Avançado">Avançado</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                      Tempo Recomendado
                    </label>
                    <input
                      type="text"
                      value={formDuration}
                      onChange={(e) => setFormDuration(e.target.value)}
                      placeholder="Ex: 15-20 min"
                      className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs text-gray-800"
                    />
                  </div>
                </div>

                {/* Ultimate core Goal */}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                    Objetivo de Desenvolvimento <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formGoal}
                    onChange={(e) => setFormGoal(e.target.value)}
                    placeholder="Qual é o ganho da criança a nível clínico, social ou sensorial? Ex: Estimular o sorriso correspondente..."
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs md:text-sm text-gray-800"
                  />
                </div>

                {/* Steps block */}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                    Passo a Passo da Brincadeira <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={formSteps}
                    onChange={(e) => setFormSteps(e.target.value)}
                    placeholder="Escreva cada passo em linhas separadas. Ex:
1. Sente a criança no centro...
2. Peça que ela deponha...
3. Brinque de sorrir..."
                    className="w-full px-4 py-3 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs md:text-sm text-gray-800 font-sans"
                  />
                </div>

                {/* Inclusive advice */}
                <div className="md:col-span-2 space-y-1.5 border-t border-gray-100 pt-4">
                  <label className="block text-xs font-bold font-mono text-gray-700 uppercase flex items-center gap-1">
                    <Sparkles size={11} className="text-amber-600" />
                    <span>Dica Inclusiva (Autismo, Ansiedade ou Táctil)</span>
                  </label>
                  <textarea
                    rows={3}
                    value={formInclusiveTips}
                    onChange={(e) => setFormInclusiveTips(e.target.value)}
                    placeholder="Adicione conselhos para pais modificarem o jogo perante sensibilidade táctil, rejeição de barulho, hiperatividade ou recusa de contacto ocular direto."
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs md:text-sm text-gray-800 font-sans"
                  />
                </div>

                {/* Contextual heritage */}
                <div className="md:col-span-2 space-y-1.5">
                  <label className="block text-xs font-bold font-mono text-gray-700 uppercase">
                    Contexto Cultural ou Histórico Angolano (Opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={formLocalHeritage}
                    onChange={(e) => setFormLocalHeritage(e.target.value)}
                    placeholder="Ex: Como este jogo se relaciona com os quintais, canções de roda antigas ou províncias tradicionais do nosso país..."
                    className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:border-[#1e3f20] outline-none text-xs md:text-sm text-gray-800 font-sans"
                  />
                </div>

              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-5 py-2.5 bg-white border border-gray-200 hover:bg-gray-100 rounded-xl text-xs font-semibold text-gray-500 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[#1e3f20] hover:bg-[#2c5332] rounded-xl text-xs font-bold text-white shadow-xs cursor-pointer active:scale-95"
                >
                  Adicionar ao Guia
                </button>
              </div>

            </motion.form>
          )}
        </AnimatePresence>

        <div className="bg-[#FAF5EF]/60 rounded-2xl p-4 md:p-5 border border-[#d5c0a3]/20 flex items-start gap-3.5 text-xs md:text-sm text-gray-600 leading-relaxed max-w-4xl mx-auto">
          <Info className="shrink-0 text-[#1e3f20] mt-0.5" size={18} />
          <p>
            <strong>Aviso Clínico Importante:</strong> Brincar de forma ativa serve para criar vínculos afetivos e estimular aptidões no lar. No entanto, lembre-se de que nada disto anula ou atrasa avaliações terapêuticas fundamentais. Se a sua criança continuar sem progresso ou manifestar sofrimento, procure o apoio do diretório de profissionais registados no NeuroPais.
          </p>
        </div>
      </section>

    </div>
  );
}
