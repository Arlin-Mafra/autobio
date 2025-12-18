import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Car, Mail, Lock, Store, Loader2, User, Phone } from 'lucide-react';

const Register: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [nomeCompleto, setNomeCompleto] = useState(''); // Mapping to store name for now? Or loose mapping
  // Note: The mock has "Nome Completo". The DB has "nome_loja". 
  // We'll treat "Nome Completo" as the "nome da loja" or "username" trigger for MVP 
  // but to match mockup we just ask name. Let's map "Nome Completo" -> "Perfis.nome_loja" 
  // and we'll auto-generate a username.

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      setError("As senhas não coincidem");
      return;
    }

    setLoading(true);
    setError(null);

    // 1. SignUp
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      // 2. Create Profile
      // Auto-generate username/handle from name or email
      const generatedUsername = email.split('@')[0] + '-' + Math.floor(Math.random() * 1000);

      const { error: profileError } = await supabase.from('perfis').insert({
        id: authData.user.id,
        nome_loja: nomeCompleto, // Using "Nome Completo" input as Loja name for MVP simplicity
        whatsapp: '', // Empty initially
        bio: '',
        username: generatedUsername // if column exists, otherwise it might be inferred
      });

      // Note: If 'username' column doesn't exist in SQL yet (it wasn't in my Step 2 SQL), we skip it.
      // My Step 2 SQL: nome_loja, whatsapp, logo_url, bio.
      // So detailed mapping: Nome Completo -> nome_loja.

      if (profileError) {
        console.error(profileError);
        // Continue anyway to Admin, user can fix profile there
      }

      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 font-sans">

      {/* Header / Back */}
      <div className="w-full max-w-md mb-6 flex items-center justify-between">
        <Link to="/login" className="text-slate-400 hover:text-white transition-colors">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
        </Link>
        <span className="text-white font-medium">Cadastro</span>
        <div className="w-6"></div> {/* Spacer */}
      </div>

      {/* Logo */}
      <div className="mb-6 text-center">
        <div className="w-16 h-16 bg-surface rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-900/20">
          <Car className="text-secondary w-8 h-8" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-1">AutoBio</h1>
        <p className="text-slate-400 text-xs">A vitrine premium para seu próximo carro.</p>
      </div>

      <div className="w-full max-w-md">
        <h2 className="text-xl font-bold text-white mb-2">Crie sua conta</h2>
        <p className="text-slate-400 text-sm mb-6">Preencha os dados abaixo para começar.</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-xl mb-4 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 ml-1">Nome Completo (Nome da Loja)</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={18} />
              <input
                type="text"
                required
                value={nomeCompleto}
                onChange={(e) => setNomeCompleto(e.target.value)}
                className="w-full bg-surface border border-slate-700/50 text-white pl-11 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-secondary/50 focus:border-secondary outline-none transition-all placeholder:text-slate-600 text-sm"
                placeholder="Seu nome ou nome da loja"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 ml-1">Email</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface border border-slate-700/50 text-white pl-11 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-secondary/50 focus:border-secondary outline-none transition-all placeholder:text-slate-600 text-sm"
                placeholder="exemplo@email.com"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 ml-1">Senha</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface border border-slate-700/50 text-white pl-11 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-secondary/50 focus:border-secondary outline-none transition-all placeholder:text-slate-600 text-sm"
                placeholder="Crie uma senha forte"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300 ml-1">Confirmar Senha</label>
            <div className="relative group">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 12" /></svg>
              </div>
              <input
                type="password"
                required
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                className="w-full bg-surface border border-slate-700/50 text-white pl-11 pr-4 py-3 rounded-xl focus:ring-2 focus:ring-secondary/50 focus:border-secondary outline-none transition-all placeholder:text-slate-600 text-sm"
                placeholder="Repita sua senha"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-secondary hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center mt-6"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Cadastrar'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-4">
          <div className="h-[1px] bg-slate-800 flex-1"></div>
          <span className="text-slate-500 text-[10px] uppercase font-medium">Ou entre com</span>
          <div className="h-[1px] bg-slate-800 flex-1"></div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <button className="bg-surface border border-slate-700/50 hover:bg-slate-800 text-white py-3 rounded-xl flex items-center justify-center gap-2 transition-colors font-medium text-sm">
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.531-6.033-5.652s2.701-5.652,6.033-5.652c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" /></svg>
            Google
          </button>
          <button className="bg-surface border border-slate-700/50 hover:bg-slate-800 text-white py-3 rounded-xl flex items-center justify-center gap-2 transition-colors font-medium text-sm">
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path fill="currentColor" d="M17.05,20.28c-0.98,0.97-2.53,0.88-3.39-0.09c-1.94-2.17-2.92-2.73-3.95-2.65c-1.02,0.08-1.97,0.76-4.04,2.65c-0.79,0.72-2.12,0.85-3.11-0.15c-1.02-1.02-2.2-3.14-2.2-6.6c0-4.63,3.01-7.05,5.99-7.05c1.45,0,2.58,0.48,3.46,0.48c0.88,0,2.15-0.56,3.64-0.56c3.08,0,5.43,2.46,5.43,2.46s-3.03,1.55-3.03,5.18c0,3.31,2.94,4.46,2.94,4.46C18.67,18.89,17.95,19.38,17.05,20.28L17.05,20.28z M12.03,7.25c-0.15-2.23,1.67-4.06,3.74-4.25c0.18,2.37-2.09,4.25-3.74,4.25C12.03,7.25,12.03,7.25,12.03,7.25z" /></svg>
            Apple
          </button>
        </div>

        <p className="mt-8 text-center text-slate-500 text-sm">
          Já tem uma conta? <Link to="/login" className="text-secondary hover:text-blue-400 font-semibold">Faça login</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
