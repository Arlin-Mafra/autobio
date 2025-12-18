import React, { useState, useEffect } from 'react';
import { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Vehicle, Profile } from '../types';
import {
  Plus, LogOut, Car, Trash2, Edit, CheckCircle,
  X, Upload, Store, Save, Loader2, Image as ImageIcon, ChevronDown, ExternalLink
} from 'lucide-react';

interface AdminDashboardProps {
  session: Session;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ session }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<'vehicles' | 'profile'>('vehicles');
  const [filterStatus, setFilterStatus] = useState<'all' | 'disponível' | 'vendido'>('all');
  const [uploading, setUploading] = useState(false);

  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<Partial<Vehicle>>({
    modelo: '',
    marca: '',
    ano: new Date().getFullYear(),
    preco: 0,
    quilometragem: 0,
    status: 'disponível',
    foto_url: ''
  });

  // Profile Form State
  const [profileData, setProfileData] = useState<Partial<Profile>>({
    nome_loja: '',
    whatsapp: '',
    bio: '',
    logo_url: ''
  });

  useEffect(() => {
    fetchData();
  }, [session]);

  const fetchData = async () => {
    try {
      setLoading(true);

      const { data: vehiclesData, error: vehiclesError } = await supabase
        .from('veiculos')
        .select('*')
        .eq('user_id', session.user.id)
        .order('created_at', { ascending: false });

      if (vehiclesError) throw vehiclesError;
      setVehicles(vehiclesData || []);

      const { data: profileData, error: profileError } = await supabase
        .from('perfis')
        .select('*')
        .eq('id', session.user.id)
        .single();

      if (profileError && profileError.code !== 'PGRST116') throw profileError;

      if (profileData) {
        setProfile(profileData);
        setProfileData(profileData);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, bucket: 'vehicles' | 'logos') => {
    if (!e.target.files || e.target.files.length === 0) return;

    try {
      setUploading(true);
      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${session.user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw new Error(`Upload falhou: ${uploadError.message}`);

      const { data } = supabase.storage.from(bucket).getPublicUrl(fileName);

      if (bucket === 'vehicles') {
        setFormData(prev => ({ ...prev, foto_url: data.publicUrl }));
      } else {
        setProfileData(prev => ({ ...prev, logo_url: data.publicUrl }));
      }
    } catch (error: any) {
      alert(`Erro no upload: ${error.message}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const vehicleData = { ...formData, user_id: session.user.id };

      if (editingId) {
        const { error } = await supabase.from('veiculos').update(vehicleData).eq('id', editingId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('veiculos').insert([vehicleData]);
        if (error) throw error;
      }

      setShowModal(false);
      setEditingId(null);
      resetForm();
      fetchData();
    } catch (error) {
      console.error('Error saving:', error);
      alert('Erro ao salvar. Verifique o console.');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      modelo: '', marca: '', ano: new Date().getFullYear(),
      preco: 0, quilometragem: 0, status: 'disponível', foto_url: ''
    });
  };

  const handleDeleteVehicle = async (id: string) => {
    if (!window.confirm('Excluir este veículo?')) return;
    try {
      const { error } = await supabase.from('veiculos').delete().eq('id', id);
      if (error) throw error;
      setVehicles(prev => prev.filter(v => v.id !== id));
    } catch (error) { console.error(error); }
  };

  const toggleStatus = async (vehicle: Vehicle) => {
    const newStatus = vehicle.status === 'vendido' ? 'disponível' : 'vendido';
    try {
      const { error } = await supabase.from('veiculos').update({ status: newStatus }).eq('id', vehicle.id);
      if (error) throw error;
      setVehicles(prev => prev.map(v => v.id === vehicle.id ? { ...v, status: newStatus } : v));
    } catch (error) { console.error(error); }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { error } = await supabase.from('perfis').upsert({ id: session.user.id, ...profileData, updated_at: new Date() });
      if (error) throw error;
      alert('Perfil salvo!');
      fetchData();
    } catch (error) { console.error(error); alert('Erro ao salvar perfil'); }
    finally { setLoading(false); }
  };

  const filteredVehicles = vehicles.filter(v => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'disponível') return v.status === 'disponível' || v.status === 'reservado';
    if (filterStatus === 'vendido') return v.status === 'vendido';
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans pb-24">
      {/* Navbar (Light Theme) */}
      <nav className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-black p-2 rounded-lg"><Car size={20} className="text-white" /></div>
            <span className="font-bold text-lg text-black">AutoBio Admin</span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href={profile?.nome_loja ? `/#/v/${profile.nome_loja}` : '#'}
              target="_blank"
              className="hidden sm:flex items-center gap-2 text-sm font-bold text-black hover:text-primary transition-colors"
              title="Abrir página pública"
            >
              Ver Minha Loja <ExternalLink size={16} />
            </a>
            <button onClick={handleSignOut} className="bg-slate-100 hover:bg-slate-200 p-2 rounded-full transition-colors text-slate-600">
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Link */}
      <div className="sm:hidden bg-white border-b border-slate-200 px-4 py-3 flex justify-between items-center shadow-sm">
        <span className="text-slate-600 text-xs font-bold">Status da loja:</span>
        <a href={profile?.nome_loja ? `/#/v/${profile.nome_loja}` : '#'} target="_blank" className="text-xs text-blue-600 font-bold flex items-center gap-1">Online <ExternalLink size={10} /></a>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">

        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Estoque Atual</h1>
          <div className="flex items-center justify-between">
            <span className="text-slate-500 font-medium">{filteredVehicles.length} Veículos</span>

            {/* Tabs / Filter */}
            <div className="flex bg-slate-200/50 p-1 rounded-full">
              {['all', 'disponível', 'vendido'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status as any)}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${filterStatus === status
                      ? 'bg-white text-black shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                    }`}
                >
                  {status === 'all' ? 'Todos' : status}
                </button>
              ))}
            </div>
          </div>
        </div>

        {activeTab === 'vehicles' ? (
          /* Vehicle List */
          <div className="space-y-4">
            {filteredVehicles.map((vehicle) => (
              <div key={vehicle.id} className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 flex items-center gap-4 hover:shadow-md transition-shadow">
                {/* Image */}
                <div className="w-24 h-24 sm:w-32 sm:h-24 bg-slate-100 rounded-2xl flex-shrink-0 overflow-hidden relative">
                  {vehicle.foto_url ? (
                    <img src={vehicle.foto_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300"><ImageIcon size={24} /></div>
                  )}
                  {vehicle.status === 'vendido' && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <span className="text-[10px] font-bold text-white uppercase bg-black px-2 py-1 rounded">Vendido</span>
                    </div>
                  )}
                  {vehicle.status !== 'vendido' && (
                    <span className="absolute top-2 left-2 px-2 py-1 rounded-md text-[10px] font-bold bg-green-100 text-green-700 uppercase">
                      Disp.
                    </span>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-lg text-slate-900 truncate">{vehicle.marca} {vehicle.modelo}</h3>
                  <p className="text-slate-500 text-xs mb-1">{vehicle.ano} • {vehicle.quilometragem.toLocaleString()} km</p>
                  <p className="font-extrabold text-lg text-slate-900">
                    {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(vehicle.preco)}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col items-end gap-3">
                  {/* Toggle (MOCK EXACT MATCH: Yellow Active) */}
                  <button
                    onClick={() => toggleStatus(vehicle)}
                    className={`relative w-14 h-8 rounded-full transition-colors flex items-center px-1 ${vehicle.status === 'vendido' ? 'bg-slate-200' : 'bg-yellow-400'}`}
                  >
                    <div className={`w-6 h-6 bg-white rounded-full shadow-sm transform transition-transform ${vehicle.status === 'vendido' ? 'translate-x-0' : 'translate-x-6'}`}></div>
                  </button>

                  <div className="flex gap-1">
                    <button onClick={() => { setEditingId(vehicle.id); setFormData(vehicle); setShowModal(true); }} className="p-2 text-slate-400 hover:text-black transition-colors">
                      <Edit size={18} />
                    </button>
                    <button onClick={() => handleDeleteVehicle(vehicle.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              </div>
            ))}

            {filteredVehicles.length === 0 && (
              <div className="text-center py-20 text-slate-400 bg-white rounded-3xl border border-dashed border-slate-200">
                <p>Nenhum veículo no estoque.</p>
              </div>
            )}
          </div>
        ) : (
          null
        )}
      </div>

      {/* Paginator / Tab Switcher (Mock has tab switcher, implemented as simple header buttons for now, can be improved but sticking to simplified version) */}

      {/* Floating Action Button (MOCK EXACT MATCH) */}
      <button
        onClick={() => { resetForm(); setShowModal(true); }}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#FAEA48] hover:bg-yellow-400 text-black rounded-full shadow-2xl flex items-center justify-center transform hover:scale-110 transition-all z-30"
      >
        <Plus size={32} />
      </button>

      {/* Modal - Novo Veículo (DARK THEME - Matches Mock #3) */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4 animate-in fade-in duration-200">
          <div className="bg-[#1A1A1A] w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-white/10 shadow-2xl overflow-hidden max-h-[95vh] flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="p-6 flex justify-between items-center bg-transparent">
              <h2 className="text-2xl font-bold text-white">{editingId ? 'Editar Veículo' : 'Novo Veículo'}</h2>
              <button onClick={() => setShowModal(false)} className="bg-white/10 p-2 rounded-full text-slate-400 hover:text-white"><X size={20} /></button>
            </div>

            <form onSubmit={handleSubmitVehicle} className="p-6 overflow-y-auto space-y-6 pt-0">
              <div className="flex justify-between items-center text-sm font-medium text-slate-400">
                <span>Fotos</span>
                <span>{formData.foto_url ? '1' : '0'} de 10 adicionadas</span>
              </div>

              {/* Photo Area (Dashed Box) */}
              <div className="relative group">
                <div className={`aspect-video rounded-3xl border-2 border-dashed ${formData.foto_url ? 'border-primary/50' : 'border-slate-700'} bg-black/30 flex flex-col items-center justify-center overflow-hidden transition-colors hover:border-primary/80`}>
                  {formData.foto_url ? (
                    <img src={formData.foto_url} className="w-full h-full object-cover" />
                  ) : (
                    <>
                      <div className="w-14 h-14 rounded-full bg-[#FAEA48]/20 flex items-center justify-center mb-3">
                        <div className="bg-[#FAEA48] p-2 rounded text-black"><ImageIcon size={20} className="fill-current" /></div>
                        {/* Simplified icon representation for 'Camera' */}
                      </div>
                      <p className="font-bold text-white">Toque para adicionar</p>
                      <p className="text-xs text-slate-500 mt-1 uppercase">JPG ou PNG</p>
                    </>
                  )}
                  <input type="file" className="absolute inset-0 opacity-0 cursor-pointer" onChange={(e) => handleImageUpload(e, 'vehicles')} disabled={uploading} />
                </div>
              </div>

              {/* Thumbnails Row (Mock #3 shows small thumbnails below) */}
              <div className="flex gap-3">
                <button type="button" className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-slate-500 hover:bg-white/10"><Plus size={20} /></button>
                {/* Placeholder for loop */}
                {formData.foto_url && (
                  <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/20 relative">
                    <img src={formData.foto_url} className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Section Header */}
              <h3 className="text-lg font-bold text-white pt-2">Detalhes do Veículo</h3>

              {/* Inputs */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-300">Modelo</label>
                  <div className="relative bg-white/5 rounded-2xl border border-white/10">
                    <input required value={formData.modelo} onChange={e => setFormData({ ...formData, modelo: e.target.value })} className="w-full bg-transparent px-5 py-4 text-white placeholder:text-slate-600 outline-none" placeholder="ex: Civic Touring" />
                    <Car className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-300">Marca</label>
                  <div className="relative bg-white/5 rounded-2xl border border-white/10">
                    <input required value={formData.marca} onChange={e => setFormData({ ...formData, marca: e.target.value })} className="w-full bg-transparent px-5 py-4 text-white placeholder:text-slate-600 outline-none appearance-none" placeholder="Selecione a marca..." />
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" size={20} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-300">Ano</label>
                    <input type="number" required value={formData.ano} onChange={e => setFormData({ ...formData, ano: parseInt(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-slate-600 outline-none" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-300">Quilometragem</label>
                    <input type="number" required value={formData.quilometragem} onChange={e => setFormData({ ...formData, quilometragem: parseInt(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-slate-600 outline-none" />
                  </div>
                </div>

                {/* Price (Hidden in Mock 3 visible area but needed) */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-300">Preço</label>
                  <input type="number" required value={formData.preco} onChange={e => setFormData({ ...formData, preco: parseFloat(e.target.value) })} className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 text-white placeholder:text-slate-600 outline-none" placeholder="R$ 0,00" />
                </div>
              </div>

              <button type="submit" disabled={loading || uploading} className="w-full bg-[#FAEA48] hover:bg-yellow-400 text-black font-extrabold py-4 rounded-3xl shadow-lg transform transition-transform active:scale-[0.98] flex items-center justify-center gap-2">
                {loading ? <Loader2 className="animate-spin" /> : <><CheckCircle size={20} className="fill-black text-[#FAEA48]" /> Cadastrar Veículo</>}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
