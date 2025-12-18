import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { Vehicle } from '../types';
import { Link } from 'react-router-dom';
import { Search, MapPin, Gauge, Car, MessageCircle, ArrowRight, User } from 'lucide-react';

interface VehicleWithStore extends Vehicle {
    perfis?: {
        nome_loja: string;
        username: string;
        logo_url: string;
        whatsapp: string;
    }
}

const Home: React.FC = () => {
    const [vehicles, setVehicles] = useState<VehicleWithStore[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchMarketplace();
    }, []);

    const fetchMarketplace = async () => {
        try {
            setLoading(true);
            // Fetch available vehicles properly joining with profiles
            const { data, error } = await supabase
                .from('veiculos')
                .select(`
            *,
            perfis (
                nome_loja,
                username,
                logo_url,
                whatsapp
            )
        `)
                .eq('status', 'disponível')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setVehicles(data as any || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredVehicles = vehicles.filter(v =>
        v.modelo.toLowerCase().includes(searchTerm.toLowerCase()) ||
        v.marca.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="min-h-screen bg-[#F8FAFC] font-sans pb-20">
            {/* Navbar */}
            <nav className="bg-white border-b border-slate-100 py-4 px-4 sticky top-0 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="bg-background w-8 h-8 rounded-lg flex items-center justify-center">
                            <Car size={18} className="text-primary" />
                        </div>
                        <span className="font-bold text-lg text-slate-900 tracking-tight">AutoBio</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <Link to="/login" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors">
                            Para Lojistas
                        </Link>
                        <Link to="/login" className="bg-background hover:bg-slate-800 text-white px-5 py-2.5 rounded-full text-sm font-bold transition-colors">
                            Entrar
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <div className="bg-background text-white pt-12 pb-24 px-4 relative overflow-hidden">
                {/* Background pattern */}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/10 to-transparent pointer-events-none"></div>

                <div className="max-w-3xl mx-auto text-center relative z-10">
                    <span className="bg-white/10 text-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4 inline-block">Marketplace Premium</span>
                    <h1 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight">
                        Encontre o seu <br />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-yellow-200">Próximo Carro</span>
                    </h1>

                    {/* Search Bar */}
                    <div className="relative max-w-xl mx-auto group">
                        <input
                            type="text"
                            placeholder="Busque por marca ou modelo..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full h-14 pl-14 pr-4 rounded-full bg-white text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-primary/30 outline-none transition-all shadow-lg text-lg font-medium"
                        />
                        <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors" size={24} />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto px-4 -mt-12 relative z-20">

                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800">Recém Chegados</h2>
                    <span className="text-sm font-medium text-slate-500">{filteredVehicles.length} ofertas</span>
                </div>

                {loading ? (
                    <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary"></div></div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredVehicles.map(vehicle => (
                            <div key={vehicle.id} className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 group hover:-translate-y-1">
                                {/* Image */}
                                <div className="aspect-[4/3] bg-slate-100 relative overflow-hidden">
                                    {vehicle.foto_url ? (
                                        <img src={vehicle.foto_url} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-slate-300"><Car size={40} /></div>
                                    )}
                                    <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1">
                                        R$ {(vehicle.preco / 1000).toFixed(1)}k
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">{vehicle.marca}</p>
                                            <h3 className="text-lg font-bold text-slate-900">{vehicle.modelo}</h3>
                                        </div>
                                        {/** Store Badge **/}
                                        {vehicle.perfis && (
                                            <Link
                                                to={`/v/${vehicle.perfis.nome_loja}`}
                                                className="w-8 h-8 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center -mr-1 hover:bg-primary/20 transition-colors"
                                                title={`Vendido por ${vehicle.perfis.nome_loja}`}
                                            >
                                                {vehicle.perfis.logo_url ? <img src={vehicle.perfis.logo_url} className="w-full h-full object-cover rounded-full" /> : <StoreIcon size={14} className="text-slate-500" />}
                                            </Link>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-3 text-xs text-slate-500 font-medium mb-4">
                                        <span className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md"><Gauge size={12} /> {vehicle.quilometragem.toLocaleString()} km</span>
                                        <span className="flex items-center gap-1 bg-slate-50 px-2 py-1 rounded-md"><Car size={12} /> {vehicle.ano}</span>
                                    </div>

                                    <a
                                        href={vehicle.perfis?.whatsapp ? `https://wa.me/${vehicle.perfis.whatsapp.replace(/\D/g, '')}?text=Olá, vi o ${vehicle.modelo} no AutoBio!` : '#'}
                                        target="_blank"
                                        className="w-full bg-background hover:bg-slate-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-colors"
                                    >
                                        <MessageCircle size={18} /> Negociar
                                    </a>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {filteredVehicles.length === 0 && !loading && (
                    <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                        <p className="text-slate-500 font-medium mb-4">Nenhum veículo encontrado com esse termo.</p>
                        <button onClick={() => setSearchTerm('')} className="text-primary font-bold hover:underline">Limpar busca</button>
                    </div>
                )}
            </div>

            <footer className="mt-20 border-t border-slate-200 py-12 text-center text-slate-400 text-sm">
                <p className="flex items-center justify-center gap-2 mb-2 font-bold text-slate-900"><Car size={20} /> AutoBio</p>
                <p>© 2024 AutoBio Market. Todos os direitos reservados.</p>
            </footer>
        </div>
    );
};

// Helper Icon
const StoreIcon = ({ size, className }: { size: number, className?: string }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7" />
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
        <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4" />
        <path d="M2 7h20" />
        <path d="M22 7v3a2 2 0 0 1-2 2v0a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12v0a2 2 0 0 1-2-2V7" />
    </svg>
);

export default Home;
