
import React, { useState, useEffect, useMemo } from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Wallet, 
  ChefHat, 
  Receipt, 
  Trophy, 
  Plus, 
  Minus,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  Package,
  ArrowRight,
  CreditCard,
  Car,
  User,
  ShoppingBag,
  Zap
} from 'lucide-react';
import { 
  PRODUCTS, 
  FIXED_COSTS, 
  WEEKLY_POT_GOAL, 
  MONTHLY_PROFIT_GOAL, 
  TARGET_PRO_LABORE, 
  LEVELS,
  MOTIVATIONAL_PHRASES,
  EXPENSE_CATEGORIES
} from './constants';
import { Sale, Expense, Production, GameLevel, Product, ExpenseCategory } from './types';

// Components
const Card: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-sm border border-slate-100 p-5 ${className}`}>
    {children}
  </div>
);

const ProgressBar: React.FC<{ progress: number; label: string; subLabel: string; colorClass?: string }> = ({ 
  progress, label, subLabel, colorClass = "bg-green-500" 
}) => {
  const clamped = Math.min(Math.max(progress, 0), 100);
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="text-xl font-bold text-slate-900">{subLabel}</p>
        </div>
        <span className="text-sm font-bold text-slate-900">{Math.round(progress)}%</span>
      </div>
      <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ease-out ${colorClass}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};

const TrafficLight: React.FC<{ status: 'green' | 'yellow' | 'red' }> = ({ status }) => {
  const colors = {
    green: 'bg-green-500 shadow-green-200',
    yellow: 'bg-yellow-400 shadow-yellow-100',
    red: 'bg-red-500 shadow-red-200'
  };
  return (
    <div className="flex items-center gap-2">
      <div className={`w-4 h-4 rounded-full ${status === 'red' ? colors.red : 'bg-slate-200'}`} />
      <div className={`w-4 h-4 rounded-full ${status === 'yellow' ? colors.yellow : 'bg-slate-200'}`} />
      <div className={`w-4 h-4 rounded-full ${status === 'green' ? colors.green : 'bg-slate-200'}`} />
    </div>
  );
};

const ProductSaleCard: React.FC<{ product: Product, onAddSale: (id: string, qty: number) => void }> = ({ product, onAddSale }) => {
  const [count, setCount] = useState<number | string>(0);
  
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (val === '') {
      setCount('');
      return;
    }
    const num = parseInt(val, 10);
    if (!isNaN(num)) {
      setCount(Math.max(0, num));
    }
  };

  const handleBlur = () => {
    if (count === '') setCount(0);
  };

  const currentCount = typeof count === 'number' ? count : 0;

  return (
    <Card className="flex items-center justify-between">
      <div className="flex-1 mr-4">
        <h4 className="font-bold text-slate-800 leading-tight">{product.name}</h4>
        <p className="text-sm text-green-600 font-semibold">Lucro: R$ {product.profit.toFixed(2)}</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="flex items-center bg-slate-50 rounded-xl p-1 border border-slate-100">
          <button 
            onClick={() => setCount(Math.max(0, currentCount - 1))}
            className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-slate-500"
          >
            <Minus size={18} />
          </button>
          
          <input 
            type="number"
            value={count}
            onChange={handleInputChange}
            onBlur={handleBlur}
            className="w-12 text-center font-bold text-lg bg-transparent focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
          />

          <button 
            onClick={() => setCount(currentCount + 1)}
            className="w-10 h-10 rounded-lg flex items-center justify-center hover:bg-white hover:shadow-sm transition-all text-slate-500"
          >
            <Plus size={18} />
          </button>
        </div>
        
        <button 
          disabled={currentCount === 0}
          onClick={() => {
            onAddSale(product.id, currentCount);
            setCount(0);
          }}
          className={`px-4 py-2 h-12 rounded-xl font-bold transition-all ${
            currentCount > 0 
              ? 'bg-green-600 text-white shadow-lg shadow-green-100' 
              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
          }`}
        >
          Lançar
        </button>
      </div>
    </Card>
  );
};

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [productions, setProductions] = useState<Production[]>([]);

  // Load persistence
  useEffect(() => {
    const savedSales = localStorage.getItem('alho_sales');
    const savedExpenses = localStorage.getItem('alho_expenses');
    const savedProductions = localStorage.getItem('alho_productions');
    if (savedSales) setSales(JSON.parse(savedSales));
    if (savedExpenses) setExpenses(JSON.parse(savedExpenses));
    if (savedProductions) setProductions(JSON.parse(savedProductions));
  }, []);

  useEffect(() => {
    localStorage.setItem('alho_sales', JSON.stringify(sales));
    localStorage.setItem('alho_expenses', JSON.stringify(expenses));
    localStorage.setItem('alho_productions', JSON.stringify(productions));
  }, [sales, expenses, productions]);

  // Calculations
  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    
    const calculatePots = (salesList: Sale[]) => {
      return salesList.reduce((acc, sale) => {
        const product = PRODUCTS.find(p => p.id === sale.productId);
        const weightFactor = product ? product.unitWeight / 500 : 1;
        return acc + (sale.quantity * weightFactor);
      }, 0);
    };

    const calculateProfit = (salesList: Sale[]) => {
      return salesList.reduce((acc, sale) => {
        const product = PRODUCTS.find(p => p.id === sale.productId);
        return acc + (sale.quantity * (product?.profit || 0));
      }, 0);
    };

    const calculateRevenue = (salesList: Sale[]) => {
      return salesList.reduce((acc, sale) => {
        const product = PRODUCTS.find(p => p.id === sale.productId);
        return acc + (sale.quantity * (product?.price || 0));
      }, 0);
    };

    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const weeklySales = sales.filter(s => new Date(s.date) >= startOfWeek);
    const monthlySales = sales.filter(s => new Date(s.date).getMonth() === new Date().getMonth());
    const todaySales = sales.filter(s => s.date === today);

    const weeklyPots = calculatePots(weeklySales);
    const weeklyProfit = calculateProfit(weeklySales);
    const monthlyProfit = calculateProfit(monthlySales);
    
    const totalExpenses = expenses.reduce((acc, e) => acc + e.value, 0);
    const realProfit = monthlyProfit - totalExpenses - FIXED_COSTS;

    const totalGarlicKg = productions.reduce((acc, p) => acc + p.garlicKg, 0);
    const totalPotsPotential = totalGarlicKg * 1.8;
    const soldPotsTotal = calculatePots(sales);
    const stockPots = Math.max(0, totalPotsPotential - soldPotsTotal);

    const currentLevel = LEVELS.find(l => weeklyPots >= l.min && weeklyPots <= l.max) || LEVELS[LEVELS.length - 1];

    let status: 'green' | 'yellow' | 'red' = 'red';
    const weeklyProgress = (weeklyPots / WEEKLY_POT_GOAL) * 100;
    if (weeklyProgress >= 80) status = 'green';
    else if (weeklyProgress >= 40) status = 'yellow';

    return {
      todayRevenue: calculateRevenue(todaySales),
      todayProfit: calculateProfit(todaySales),
      weeklyPots,
      weeklyProfit,
      monthlyProfit,
      realProfit,
      totalExpenses,
      stockPots,
      totalGarlicKg,
      currentLevel,
      status,
      canPayProLabore: realProfit >= TARGET_PRO_LABORE
    };
  }, [sales, expenses, productions]);

  const addSale = (productId: string, quantity: number) => {
    if (quantity <= 0) return;
    const newSale: Sale = {
      productId,
      quantity,
      date: new Date().toISOString().split('T')[0]
    };
    setSales(prev => [...prev, newSale]);
  };

  const addExpense = (description: string, value: number, category: ExpenseCategory) => {
    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      description,
      value,
      category,
      date: new Date().toISOString().split('T')[0]
    };
    setExpenses(prev => [...prev, newExpense]);
  };

  const addProduction = (kg: number) => {
    const newProd: Production = {
      garlicKg: kg,
      date: new Date().toISOString().split('T')[0]
    };
    setProductions(prev => [...prev, newProd]);
  };

  const getExpenseIcon = (category: ExpenseCategory) => {
    if (category.includes('Cartão')) return <CreditCard size={16} />;
    if (category === 'Uber' || category === 'Gasolina' || category === 'Sem parar') return <Car size={16} />;
    if (category === 'Funcionário' || category === 'Salário' || category === 'Convênio') return <User size={16} />;
    if (category === 'Mercado' || category === 'Pote 500' || category === 'Sacola' || category === 'Alho') return <ShoppingBag size={16} />;
    if (category === 'Mc Donalds') return <ChefHat size={16} />;
    if (category === 'Vivo' || category === 'DAS') return <Receipt size={16} />;
    return <Zap size={16} />;
  }

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pl-64 bg-slate-50 text-slate-900">
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:top-0 md:bottom-auto md:w-64 md:h-screen glass border-t md:border-t-0 md:border-r border-slate-200">
        <div className="hidden md:flex flex-col p-6 space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-green-200">
              <Package size={24} />
            </div>
            <span className="text-xl font-extrabold tracking-tight text-green-800">Alho Elite</span>
          </div>
          
          <div className="space-y-2">
            {[
              { id: 'home', icon: LayoutDashboard, label: 'Geral' },
              { id: 'sales', icon: ShoppingCart, label: 'Vendas' },
              { id: 'cash', icon: Wallet, label: 'Lucro' },
              { id: 'production', icon: ChefHat, label: 'Produção' },
              { id: 'costs', icon: Receipt, label: 'Custos' },
              { id: 'game', icon: Trophy, label: 'Progresso' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === item.id ? 'bg-green-600 text-white shadow-md' : 'text-slate-500 hover:bg-slate-100'
                }`}
              >
                <item.icon size={20} />
                <span className="font-semibold">{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="md:hidden grid grid-cols-6 h-16 items-center px-2">
          {[
            { id: 'home', icon: LayoutDashboard },
            { id: 'sales', icon: ShoppingCart },
            { id: 'cash', icon: Wallet },
            { id: 'production', icon: ChefHat },
            { id: 'costs', icon: Receipt },
            { id: 'game', icon: Trophy },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center h-full transition-colors ${
                activeTab === item.id ? 'text-green-600' : 'text-slate-400'
              }`}
            >
              <item.icon size={22} />
            </button>
          ))}
        </div>
      </nav>

      <main className="p-4 md:p-8 max-w-5xl mx-auto space-y-6">
        <header className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">
              {activeTab === 'home' && "Dashboard Principal"}
              {activeTab === 'sales' && "Lançar Vendas"}
              {activeTab === 'cash' && "Lucro e Caixa"}
              {activeTab === 'production' && "Gestão de Produção"}
              {activeTab === 'costs' && "Custos e Despesas"}
              {activeTab === 'game' && "Nível de Evolução"}
            </h1>
            <p className="text-sm text-slate-500">{new Date().toLocaleDateString('pt-BR', { dateStyle: 'long' })}</p>
          </div>
          <div className="flex items-center gap-3 bg-white p-2 px-3 rounded-full border border-slate-100 shadow-sm">
            <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${stats.currentLevel.color} ${stats.currentLevel.textColor}`}>
              {stats.currentLevel.name}
            </span>
            <TrafficLight status={stats.status} />
          </div>
        </header>

        {activeTab === 'home' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <ProgressBar 
                  label="Meta Semanal (Potes)" 
                  subLabel={`${stats.weeklyPots.toFixed(1)} / ${WEEKLY_POT_GOAL}`}
                  progress={(stats.weeklyPots / WEEKLY_POT_GOAL) * 100}
                />
                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                  <span className="text-sm text-slate-500">Restam para a meta:</span>
                  <span className="text-lg font-bold text-green-600">
                    {Math.max(0, WEEKLY_POT_GOAL - stats.weeklyPots).toFixed(1)} potes
                  </span>
                </div>
              </Card>
              <Card>
                <ProgressBar 
                  label="Meta Mensal de Lucro" 
                  subLabel={`R$ ${stats.monthlyProfit.toLocaleString()} / R$ ${MONTHLY_PROFIT_GOAL.toLocaleString()}`}
                  progress={(stats.monthlyProfit / MONTHLY_PROFIT_GOAL) * 100}
                  colorClass="bg-blue-500"
                />
                <div className="mt-4 pt-4 border-t flex justify-between items-center">
                  <span className="text-sm text-slate-500">Ritmo atual:</span>
                  <span className={`text-lg font-bold ${stats.status === 'green' ? 'text-green-600' : 'text-yellow-600'}`}>
                    {stats.status === 'green' ? 'Excelente' : 'Atenção'}
                  </span>
                </div>
              </Card>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="flex flex-col items-center justify-center py-6 text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Vendas Hoje</p>
                <p className="text-xl font-bold text-slate-800">R$ {stats.todayRevenue.toFixed(2)}</p>
              </Card>
              <Card className="flex flex-col items-center justify-center py-6 text-center border-l-4 border-l-green-500">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Lucro Hoje</p>
                <p className="text-xl font-bold text-green-600">R$ {stats.todayProfit.toFixed(2)}</p>
              </Card>
              <Card className="flex flex-col items-center justify-center py-6 text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Estoque Potes</p>
                <p className="text-xl font-bold text-slate-800">{Math.round(stats.stockPots)} un</p>
              </Card>
              <Card className="flex flex-col items-center justify-center py-6 text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Despesas Mês</p>
                <p className="text-xl font-bold text-red-500">R$ {stats.totalExpenses.toFixed(2)}</p>
              </Card>
            </div>

            <Card className={`border-2 ${stats.canPayProLabore ? 'border-green-500 bg-green-50' : 'border-yellow-400 bg-yellow-50'}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stats.canPayProLabore ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'}`}>
                    {stats.canPayProLabore ? <CheckCircle2 size={28} /> : <AlertTriangle size={28} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Pagamento Pró-Labore</h3>
                    <p className="text-sm text-slate-600">
                      {stats.canPayProLabore 
                        ? `Parabéns! Você já pode retirar seus R$ ${TARGET_PRO_LABORE.toLocaleString()}.` 
                        : `Faltam R$ ${(TARGET_PRO_LABORE - stats.realProfit).toFixed(2)} de lucro real para bater seu pró-labore.`}
                    </p>
                  </div>
                </div>
                <div className="hidden md:block text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Disponível Real</p>
                  <p className={`text-2xl font-black ${stats.canPayProLabore ? 'text-green-600' : 'text-slate-800'}`}>
                    R$ {stats.realProfit.toFixed(2)}
                  </p>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'sales' && (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
            <p className="text-slate-500 mb-4 font-medium italic">Selecione ou digite a quantidade vendida:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRODUCTS.map(product => (
                <ProductSaleCard 
                  key={product.id} 
                  product={product} 
                  onAddSale={addSale} 
                />
              ))}
            </div>
            
            <div className="mt-8">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <TrendingUp size={20} className="text-green-600" />
                Vendas de Hoje
              </h3>
              <Card className="divide-y divide-slate-100 p-0 overflow-hidden">
                {sales.filter(s => s.date === new Date().toISOString().split('T')[0]).length === 0 ? (
                  <p className="p-8 text-center text-slate-400 italic">Nenhuma venda lançada ainda hoje.</p>
                ) : (
                  sales.filter(s => s.date === new Date().toISOString().split('T')[0]).slice().reverse().map((sale, i) => {
                    const product = PRODUCTS.find(p => p.id === sale.productId);
                    return (
                      <div key={i} className="px-6 py-4 flex justify-between items-center bg-white hover:bg-slate-50 transition-colors">
                        <div>
                          <p className="font-bold text-slate-800">{product?.name}</p>
                          <p className="text-xs text-slate-400 font-medium">{sale.quantity} unidade(s)</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-green-600">+ R$ {(sale.quantity * (product?.profit || 0)).toFixed(2)}</p>
                          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-tight">Lucro Bruto</p>
                        </div>
                      </div>
                    );
                  })
                )}
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'cash' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="bg-gradient-to-br from-green-600 to-green-700 text-white">
                <p className="text-green-100 font-bold text-xs uppercase tracking-widest mb-2">Lucro Semanal Acumulado</p>
                <p className="text-3xl font-black">R$ {stats.weeklyProfit.toLocaleString()}</p>
                <div className="mt-4 flex items-center gap-2 text-sm text-green-100">
                  <TrendingUp size={16} />
                  <span>Meta Semanal: 200 potes</span>
                </div>
              </Card>
              <Card className="bg-gradient-to-br from-blue-600 to-blue-700 text-white">
                <p className="text-blue-100 font-bold text-xs uppercase tracking-widest mb-2">Lucro Mensal Bruto</p>
                <p className="text-3xl font-black">R$ {stats.monthlyProfit.toLocaleString()}</p>
                <div className="mt-4 flex items-center gap-2 text-sm text-blue-100">
                  <TrendingUp size={16} />
                  <span>Meta: R$ {MONTHLY_PROFIT_GOAL.toLocaleString()}</span>
                </div>
              </Card>
            </div>

            <Card>
              <h3 className="font-bold text-slate-800 mb-4 border-b pb-2">Resumo de Caixa Mês</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Lucro Bruto (Produtos)</span>
                  <span className="font-bold text-slate-800">R$ {stats.monthlyProfit.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Despesas Extras (Variáveis)</span>
                  <span className="font-bold text-red-500">- R$ {stats.totalExpenses.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-500">Custos Fixos</span>
                  <span className="font-bold text-red-500">- R$ {FIXED_COSTS.toFixed(2)}</span>
                </div>
                <div className="pt-4 border-t flex justify-between items-center">
                  <span className="font-bold text-slate-800">Lucro Real Disponível</span>
                  <span className={`text-2xl font-black ${stats.realProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    R$ {stats.realProfit.toFixed(2)}
                  </span>
                </div>
              </div>
            </Card>

            <div className={`p-6 rounded-2xl flex items-center gap-4 border-2 ${stats.canPayProLabore ? 'bg-green-600 text-white border-green-400' : 'bg-white text-slate-600 border-slate-200'}`}>
              <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center">
                <Wallet size={32} />
              </div>
              <div>
                <h4 className="text-lg font-bold">Status do Pró-Labore</h4>
                <p className="opacity-90">
                  {stats.canPayProLabore 
                    ? "PODE PAGAR! Você bateu a meta de retirada mensal." 
                    : "AINDA NÃO PODE. O lucro real atual é menor que o desejado."}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'production' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <Card>
              <h3 className="font-bold text-slate-800 mb-4">Nova Compra de Matéria Prima</h3>
              <div className="flex flex-col md:flex-row gap-4">
                <input 
                  type="number" 
                  placeholder="KG de alho comprado" 
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-green-500"
                  id="garlicInput"
                />
                <button 
                  onClick={() => {
                    const input = document.getElementById('garlicInput') as HTMLInputElement;
                    const val = parseFloat(input.value);
                    if (val > 0) {
                      addProduction(val);
                      input.value = '';
                    }
                  }}
                  className="bg-green-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-green-200 hover:bg-green-700 transition-all"
                >
                  Registrar Compra
                </button>
              </div>
              <p className="mt-3 text-xs text-slate-400">Dica: 1kg de alho gera aproximadamente 1.8 potes de 500g processados.</p>
            </Card>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Comprado (Semana)</p>
                <p className="text-2xl font-bold text-slate-800">{stats.totalGarlicKg.toFixed(1)} KG</p>
              </Card>
              <Card className="text-center">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Estimativa de Potes</p>
                <p className="text-2xl font-bold text-slate-800">~{Math.round(stats.totalGarlicKg * 1.8)} un</p>
              </Card>
              <Card className="text-center border-b-4 border-b-green-500">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Estoque Estimado</p>
                <p className="text-2xl font-black text-green-600">{Math.round(stats.stockPots)} un</p>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'costs' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <Card>
              <h3 className="font-bold text-slate-800 mb-4">Lançar Saída de Caixa</h3>
              <div className="space-y-4">
                <input id="costDesc" type="text" placeholder="Descrição opcional (ex: Manutenção)" className="w-full px-4 py-3 rounded-xl border border-slate-200" />
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Categoria da Saída</label>
                    <select id="costCat" className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white">
                      {EXPENSE_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex-1">
                    <label className="text-[10px] font-bold text-slate-400 uppercase ml-1">Valor Gasto (R$)</label>
                    <input id="costVal" type="number" placeholder="0.00" className="w-full px-4 py-3 rounded-xl border border-slate-200" />
                  </div>
                </div>
                <button 
                  onClick={() => {
                    const descInput = document.getElementById('costDesc') as HTMLInputElement;
                    const valInput = document.getElementById('costVal') as HTMLInputElement;
                    const catSelect = document.getElementById('costCat') as HTMLSelectElement;
                    
                    const desc = descInput.value || catSelect.value;
                    const val = parseFloat(valInput.value);
                    const cat = catSelect.value as ExpenseCategory;
                    
                    if (val > 0) {
                      addExpense(desc, val, cat);
                      descInput.value = '';
                      valInput.value = '';
                    }
                  }}
                  className="w-full bg-slate-800 text-white px-8 py-3 rounded-xl font-bold hover:bg-slate-900 transition-colors"
                >
                  Registrar Saída
                </button>
              </div>
            </Card>

            <Card>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-slate-800">Custo x Faturamento</h3>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${stats.totalExpenses > (stats.monthlyProfit * 0.2) ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                  {stats.totalExpenses > (stats.monthlyProfit * 0.2) ? 'Custos Elevados' : 'Saudável'}
                </span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Limite sugerido (20% do lucro bruto)</span>
                  <span className="font-bold">R$ {(stats.monthlyProfit * 0.2).toFixed(2)}</span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${stats.totalExpenses > (stats.monthlyProfit * 0.2) ? 'bg-red-500' : 'bg-green-500'}`} 
                    style={{ width: `${Math.min(100, (stats.totalExpenses / (stats.monthlyProfit * 0.2 || 1)) * 100)}%` }}
                  />
                </div>
              </div>
            </Card>

            <div className="space-y-2">
              <h3 className="font-bold text-slate-800">Últimos Lançamentos</h3>
              <div className="space-y-2">
                {expenses.length === 0 ? (
                  <p className="text-slate-400 italic text-center py-8">Nenhuma despesa lançada.</p>
                ) : (
                  expenses.slice().reverse().map(exp => (
                    <Card key={exp.id} className="py-3 px-4 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-slate-100 rounded-lg text-slate-500">
                          {getExpenseIcon(exp.category)}
                        </div>
                        <div>
                          <p className="text-sm font-bold text-slate-800">{exp.description}</p>
                          <p className="text-[10px] text-slate-400 uppercase font-bold">{exp.category}</p>
                        </div>
                      </div>
                      <span className="font-bold text-red-500">R$ {exp.value.toFixed(2)}</span>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'game' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            <div className={`p-8 rounded-3xl ${stats.currentLevel.color} ${stats.currentLevel.textColor} text-center shadow-xl`}>
              <div className="inline-block p-4 bg-white/20 rounded-2xl mb-4">
                <Trophy size={48} className="mx-auto" />
              </div>
              <p className="text-sm font-bold uppercase tracking-[0.2em] opacity-80 mb-1">Nível Atual</p>
              <h2 className="text-4xl font-black mb-4 uppercase">{stats.currentLevel.name}</h2>
              <p className="text-lg italic font-medium">
                "{MOTIVATIONAL_PHRASES[Math.floor(Math.random() * MOTIVATIONAL_PHRASES.length)]}"
              </p>
            </div>

            <Card className="p-0 overflow-hidden">
              <div className="bg-slate-50 p-4 font-bold text-slate-500 text-xs uppercase tracking-widest border-b">Evolução de Carreira</div>
              <div className="divide-y">
                {LEVELS.map(lvl => {
                  const isCurrent = stats.currentLevel.name === lvl.name;
                  const isUnlocked = stats.weeklyPots >= lvl.min;
                  return (
                    <div key={lvl.name} className={`flex items-center gap-4 p-4 ${isCurrent ? 'bg-slate-50' : ''}`}>
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isUnlocked ? lvl.color : 'bg-slate-200'} text-white`}>
                        <Trophy size={18} />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-center">
                          <h4 className={`font-bold ${isUnlocked ? 'text-slate-800' : 'text-slate-400'}`}>{lvl.name}</h4>
                          {isCurrent && <span className="bg-green-100 text-green-700 text-[10px] px-2 py-0.5 rounded-full font-bold">VOCÊ ESTÁ AQUI</span>}
                        </div>
                        <p className="text-xs text-slate-400">{lvl.min} - {lvl.max === Infinity ? '∞' : lvl.max} potes/semana</p>
                      </div>
                      <div className="text-right">
                        {isUnlocked ? <CheckCircle2 className="text-green-500" /> : <div className="w-5 h-5 rounded-full border-2 border-slate-200" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card className="flex flex-col items-center text-center p-6 grayscale hover:grayscale-0 transition-all cursor-help opacity-50">
                <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center text-amber-600 mb-3 shadow-inner">
                   <Trophy size={32} />
                </div>
                <h5 className="font-bold text-slate-800">Semana Batida</h5>
                <p className="text-[10px] text-slate-400">Em breve</p>
              </Card>
              <Card className="flex flex-col items-center text-center p-6 grayscale hover:grayscale-0 transition-all cursor-help opacity-50">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-3 shadow-inner">
                   <TrendingUp size={32} />
                </div>
                <h5 className="font-bold text-slate-800">Recorde Vendas</h5>
                <p className="text-[10px] text-slate-400">Em breve</p>
              </Card>
            </div>

            {stats.weeklyPots >= WEEKLY_POT_GOAL && (
              <div className="bg-green-600 p-6 rounded-2xl text-white flex items-center gap-4 animate-bounce">
                <div className="bg-white/20 p-3 rounded-full">
                  <Trophy size={32} />
                </div>
                <div>
                  <h4 className="text-xl font-bold">META BATIDA!</h4>
                  <p className="text-green-100">Você atingiu o status ELITE esta semana. Incrível!</p>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
