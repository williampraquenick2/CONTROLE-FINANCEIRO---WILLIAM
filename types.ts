
export interface Product {
  id: string;
  name: string;
  price: number;
  cost: number;
  profit: number;
  unitWeight: number; // in grams (for conversion)
}

export interface Sale {
  productId: string;
  quantity: number;
  date: string;
}

export type ExpenseCategory = 
  | 'Pote 500' | 'Funcionário' | 'Gasolina' | 'Mercado' | 'Alho' 
  | 'Outro' | 'Sacola' | 'Uber' | 'Vivo' | 'Convênio' | 'DAS' 
  | 'Salário' | 'Cartão Fernanda' | 'Cartão William' | 'Mc Donalds' 
  | 'Adesivo' | 'Sem parar';

export interface Expense {
  id: string;
  description: string;
  value: number;
  category: ExpenseCategory;
  date: string;
}

export interface Production {
  garlicKg: number;
  date: string;
}

export enum GameLevel {
  INICIANTE = 'Iniciante',
  EM_CRESCIMENTO = 'Em Crescimento',
  PROFISSIONAL = 'Profissional',
  ELITE = 'Elite'
}

export interface BusinessState {
  sales: Sale[];
  expenses: Expense[];
  productions: Production[];
  fixedCosts: number;
  weeklyGoalPots: number;
  monthlyProfitGoal: number;
  targetProLabore: number;
}
