
import { Product, GameLevel, ExpenseCategory } from './types';

export const PRODUCTS: Product[] = [
  { id: 'alho-500g', name: 'Alho Triturado 500g', price: 26, cost: 10.56, profit: 15.44, unitWeight: 500 },
  { id: 'alho-250g', name: 'Alho Triturado 250g', price: 15, cost: 5.28, profit: 9.72, unitWeight: 250 },
  { id: 'revenda-18', name: 'Revenda (Principal) 500g', price: 18.50, cost: 10.56, profit: 7.94, unitWeight: 500 },
  { id: 'revenda-21', name: 'Revenda (Menor) 500g', price: 21.50, cost: 10.56, profit: 10.94, unitWeight: 500 },
  { id: 'alho-temp-250g', name: 'Alho Temperado 250g', price: 22.00, cost: 10.60, profit: 11.40, unitWeight: 250 },
  { id: 'temp-completo', name: 'Tempero Completo', price: 24.00, cost: 11.00, profit: 13.00, unitWeight: 500 },
  { id: 'temp-bacon', name: 'Tempero de Bacon', price: 25.00, cost: 12.60, profit: 12.40, unitWeight: 500 },
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Pote 500', 'Funcionário', 'Gasolina', 'Mercado', 'Alho', 
  'Outro', 'Sacola', 'Uber', 'Vivo', 'Convênio', 'DAS', 
  'Salário', 'Cartão Fernanda', 'Cartão William', 'Mc Donalds', 
  'Adesivo', 'Sem parar'
];

export const FIXED_COSTS = 5475;
export const WEEKLY_POT_GOAL = 200;
export const MONTHLY_PROFIT_GOAL = 14000;
export const TARGET_PRO_LABORE = 6000;

export const LEVELS = [
  { name: GameLevel.INICIANTE, min: 0, max: 120, color: 'bg-slate-400', textColor: 'text-slate-800' },
  { name: GameLevel.EM_CRESCIMENTO, min: 121, max: 160, color: 'bg-blue-400', textColor: 'text-blue-900' },
  { name: GameLevel.PROFISSIONAL, min: 161, max: 199, color: 'bg-indigo-500', textColor: 'text-white' },
  { name: GameLevel.ELITE, min: 200, max: Infinity, color: 'bg-amber-500', textColor: 'text-amber-950' },
];

export const MOTIVATIONAL_PHRASES = [
  "O sabor do sucesso é temperado com esforço!",
  "Cada pote vendido é um passo rumo à sua liberdade!",
  "Você é o mestre dos temperos e dos lucros!",
  "Bateu a meta? O prêmio é a sua evolução!",
  "Alho de qualidade, lucro de elite!"
];
