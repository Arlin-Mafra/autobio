import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Profile, Vehicle } from '../types';
import { MessageCircle, MapPin, Gauge, Car, AlertCircle } from 'lucide-react';

const PublicStore: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('Todos');

  useEffect(() => {
    if (username) {
      fetchStoreData(username);
    }
  }, [username]);

  const fetchStoreData = async (storeName: string) => {
    try {
      setLoading(true);
      setError(null);

      // 1. Fetch Profile
      let profileData: Profile | null = null;
      const { data } = await supabase.from('perfis').select('*').ilike('nome_loja', storeName.replace(/-/g, ' ')).maybeSingle();
      profileData = data;

      if (!profileData) {
        // Fallback direct match
        const { data: direct } = await supabase.from('perfis').select('*').ilike('nome_loja', storeName).maybeSingle();
        profileData = direct;
      }

      if (!profileData) throw new Error('Loja não encontrada');
      setProfile(profileData);

      // 2. Fetch Vehicles
      const { data: vehiclesData, error: vError } = await supabase
        .from('veiculos')
        .select('*')
        .eq('user_id', profileData.id)
        .eq('status', 'disponível')
        .order('created_at', { ascending: false });

      if (vError) throw vError;
      setVehicles(vehiclesData || []);

    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Erro ao carregar loja');
    } finally {
      setLoading(false);
    }
  };

  const getWhatsAppLink = (vehicle?: Vehicle) => {
    if (!profile?.whatsapp) return '#';
    let text = vehicle
      ? `Olá! Tenho interesse no ${vehicle.marca} ${vehicle.modelo} anunciado.`
      : `Olá! Vim pela sua vitrine digital.`;
    return `https://wa.me/${profile.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
  };

  const filteredVehicles = vehicles; // Add filtering logic here if needed based on activeFilter

  if (loading) return <div className="min-h-screen bg-[#F2F4F8] flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div></div>;

  if (error || !profile) return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <h2 className="text-white text-xl font-bold">Loja não encontrada</h2>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F2F4F8] pb-20 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-background flex items-center justify-center overflow-hidden">
              {profile.logo_url ? <img src={profile.logo_url} className="w-full h-full object-cover" /> : <Car className="text-primary w-5 h-5" />}
            </div>
            <div>
              <h1 className="font-bold text-gray-900 text-sm md:text-base">{profile.nome_loja}</h1>
              <p className="text-xs text-slate-500 flex items-center gap-1"><MapPin size={10} /> Local</p>
            </div>
          </div>
          {/* Desktop Contact Button */}
          <a href={getWhatsAppLink()} target="_blank" className="hidden md:flex bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-full text-sm font-bold items-center gap-2 transition-colors">
            <MessageCircle size={16} /> Fale Conosco
          </a>
        </div>
      </header>

      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <div className="p-4 md:p-6">
          <div className="w-full aspect-[2/1] md:aspect-[3/1] bg-background rounded-3xl overflow-hidden relative shadow-2xl shadow-blue-900/20 group">
            {/* Placeholder Hero Image */}
            <img src="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?q=80&w=1000&auto=format&fit=crop" className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" alt="Hero" />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6 md:bottom-10 md:left-10">
              <span className="bg-primary text-black text-[10px] md:text-xs font-bold px-2 py-1 rounded uppercase mb-2 inline-block">Oferta da Semana</span>
              <h2 className="text-3xl md:text-5xl font-extrabold text-white leading-none">Destaques do<br />Estoque</h2>
            </div>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="px-4 md:px-6 mb-6 overflow-x-auto no-scrollbar">
          <div className="flex gap-2">
            {['Todos', 'SUV', 'Sedan', 'Hatch', 'Premium'].map(cat => (
              <button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition-colors ${activeFilter === cat ? 'bg-background text-white' : 'bg-white text-slate-600 shadow-sm hover:bg-slate-50'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Vehicle List - UPDATED FOR DESKTOP GRID */}
        <div className="px-4 md:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {vehicles.map((vehicle) => (
            <div key={vehicle.id} className="bg-white p-4 rounded-3xl shadow-lg shadow-slate-200/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col">
              {/* Card Image */}
              <div className="w-full aspect-video rounded-2xl bg-slate-100 overflow-hidden relative mb-4">
                {vehicle.foto_url ? (
                  <img src={vehicle.foto_url} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-300"><Car size={40} /></div>
                )}
                <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-lg text-xs font-medium flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500"></span> Flex
                </div>
              </div>

              {/* Details */}
              <div className="mb-4 flex-1">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">{vehicle.marca}</span>
                <h3 className="text-xl font-bold text-gray-900 line-clamp-1" title={`${vehicle.modelo} ${vehicle.ano}`}>{vehicle.modelo} {vehicle.ano}</h3>
                <div className="flex items-center gap-3 mt-2 text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1"><Gauge size={14} className="text-primary" /> {vehicle.quilometragem.toLocaleString()} km</span>
                  <span className="flex items-center gap-1">•</span>
                  <span className="flex items-center gap-1"><Car size={14} className="text-primary" /> Auto</span>
                </div>
              </div>

              {/* Price & Action */}
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-slate-50">
                <div className="pr-2">
                  <span className="block text-[10px] uppercase font-bold text-slate-400">Valor à vista</span>
                  <span className="text-lg font-extrabold text-primary-hover whitespace-nowrap">
                    {(vehicle.preco / 1000).toFixed(1)}k
                  </span>
                </div>
                <a
                  href={getWhatsAppLink(vehicle)}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-primary hover:bg-primary-hover text-black font-bold px-4 py-2 rounded-full flex items-center gap-1 text-sm shadow-lg shadow-yellow-500/20 active:scale-95 transition-transform whitespace-nowrap"
                >
                  <MessageCircle size={16} /> Negociar
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer Float (Mobile Only) */}
      <div className="fixed bottom-6 right-6 md:hidden">
        <a
          href={getWhatsAppLink()}
          className="w-14 h-14 bg-[#25D366] rounded-full shadow-2xl flex items-center justify-center text-white hover:scale-110 transition-transform"
        >
          <MessageCircle size={32} />
        </a>
      </div>
    </div>
  );
};

export default PublicStore;
