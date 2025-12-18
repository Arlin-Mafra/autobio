export interface Vehicle {
  id: string;
  user_id: string;
  modelo: string;
  marca: string;
  ano: number;
  preco: number;
  quilometragem: number;
  foto_url: string | null;
  status: 'disponível' | 'reservado' | 'vendido';
  created_at: string;
}

export interface Profile {
  id: string;
  nome_loja: string;
  whatsapp: string;
  logo_url: string | null;
  bio: string | null;
  created_at: string;
}
