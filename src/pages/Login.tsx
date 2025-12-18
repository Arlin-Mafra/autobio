import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Mail, Loader2, AlertCircle, Eye, EyeOff, Car } from 'lucide-react';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">

      {/* Logo Section */}
      <div className="mb-8 text-center animate-in fade-in zoom-in duration-500">
        <div className="w-20 h-20 bg-surface rounded-3xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-900/20">
          <Car className="text-secondary w-10 h-10" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-1">AutoBio</h1>
        <p className="text-slate-400 text-sm">Sua vitrine automotiva premium</p>
      </div>

      <div className="w-full max-w-md animate-in slide-in-from-bottom-4 duration-500 delay-150">
        <h2 className="text-2xl font-bold text-white mb-2 text-center">Bem-vindo de volta</h2>
        <p className="text-slate-400 text-center mb-8">Insira seus dados para acessar sua garagem.</p>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-500 p-3 rounded-xl flex items-center gap-2 mb-6 text-sm">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 ml-1">Email ou Usuário</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={20} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-surface border border-slate-700/50 text-white pl-12 pr-4 py-3.5 rounded-xl focus:ring-2 focus:ring-secondary/50 focus:border-secondary outline-none transition-all placeholder:text-slate-600"
                placeholder="exemplo@email.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-300 ml-1">Senha</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={20} />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-surface border border-slate-700/50 text-white pl-12 pr-12 py-3.5 rounded-xl focus:ring-2 focus:ring-secondary/50 focus:border-secondary outline-none transition-all placeholder:text-slate-600"
                placeholder="********"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            <div className="flex justify-end">
              <a href="#" className="text-sm text-secondary hover:text-blue-400 font-medium">Esqueceu a senha?</a>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-secondary hover:bg-blue-600 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98] flex items-center justify-center mt-4"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : 'Entrar'}
          </button>
        </form>

        <div className="my-8 flex items-center gap-4">
          <div className="h-[1px] bg-slate-800 flex-1"></div>
          <span className="text-slate-500 text-xs uppercase font-medium">Ou continue com</span>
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
          Não tem uma conta? <Link to="/register" className="text-secondary hover:text-blue-400 font-semibold">Criar uma conta</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
