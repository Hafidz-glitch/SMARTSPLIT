/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo, ReactNode } from 'react';
import { 
  Settings, 
  Info, 
  Wallet, 
  Trash2, 
  Save, 
  Share2, 
  X, 
  Check, 
  Percent, 
  Layers, 
  PiggyBank, 
  TrendingUp 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Category {
  id: string;
  name: string;
  percentage: number;
  color: string;
  isReward?: boolean;
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'kebutuhan', name: 'Kebutuhan', percentage: 50, color: 'bg-primary-yellow' },
  { id: 'tabungan', name: 'Tabungan', percentage: 10, color: 'bg-white' },
  { id: 'zakat', name: 'Zakat/Sosial', percentage: 5, color: 'bg-white' },
  { id: 'darurat', name: 'Dana Darurat', percentage: 10, color: 'bg-white' },
  { id: 'investasi', name: 'Investasi', percentage: 15, color: 'bg-white' },
  { id: 'reward', name: 'Reward', percentage: 10, color: 'bg-secondary-green', isReward: true },
];

const formatter = new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0
});

export default function App() {
  const [income, setIncome] = useState<number>(() => {
    const saved = localStorage.getItem('ss_income');
    return saved ? parseFloat(saved) : 0;
  });

  const [categories, setCategories] = useState<Category[]>(() => {
    const saved = localStorage.getItem('ss_categories');
    return saved ? JSON.parse(saved) : DEFAULT_CATEGORIES;
  });

  const [isInfoOpen, setIsInfoOpen] = useState(false);
  const [showCopySuccess, setShowCopySuccess] = useState(false);

  useEffect(() => {
    localStorage.setItem('ss_income', income.toString());
    localStorage.setItem('ss_categories', JSON.stringify(categories));
  }, [income, categories]);

  const totalPercentage = useMemo(() => 
    categories.reduce((sum, cat) => sum + cat.percentage, 0),
    [categories]
  );

  const handlePercentageChange = (id: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    setCategories(prev => prev.map(cat => 
      cat.id === id ? { ...cat, percentage: numValue } : cat
    ));
  };

  const handleReset = () => {
    if (confirm('Apakah Anda yakin ingin menghapus semua data?')) {
      setIncome(0);
      setCategories(DEFAULT_CATEGORIES);
    }
  };

  const handleSave = () => {
    if (income > 0) {
      alert(`Transaksi senilai ${formatter.format(income)} berhasil disimpan secara lokal!`);
    } else {
      alert('Silakan masukkan jumlah pendapatan.');
    }
  };

  const handleShare = async () => {
    let summary = `*SMARTSPLIT BREAKDOWN*\nTotal: ${formatter.format(income)}\n\n`;
    categories.forEach(cat => {
      const amount = income * (cat.percentage / 100);
      summary += `• ${cat.name} (${cat.percentage}%): ${formatter.format(amount)}\n`;
    });

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Rincian Anggaran SmartSplit',
          text: summary,
        });
      } catch (err) {
        copyToClipboard(summary);
      }
    } else {
      copyToClipboard(summary);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setShowCopySuccess(true);
      setTimeout(() => setShowCopySuccess(false), 2000);
    });
  };

  return (
    <div className="min-h-screen pb-48 pt-20">
      {/* Top Bar */}
      <header className="fixed top-0 left-0 w-full z-50 bg-primary-yellow border-b-4 border-neo-black shadow-[0px_4px_0px_0px_rgba(0,0,0,1)] px-6 h-16 flex justify-between items-center safe-top">
        <div className="flex items-center gap-3">
          <Wallet className="w-6 h-6" strokeWidth={3} />
          <h1 className="text-2xl font-black uppercase tracking-tighter italic">SMARTSPLIT</h1>
        </div>
        <div className="flex gap-2">
          <button className="p-2 active:translate-y-[2px] transition-all">
            <Settings className="w-6 h-6" strokeWidth={3} />
          </button>
          <button 
            onClick={() => setIsInfoOpen(true)}
            className="p-2 active:translate-y-[2px] transition-all"
          >
            <Info className="w-6 h-6" strokeWidth={3} />
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-6 space-y-8">
        {/* Warning */}
        <AnimatePresence>
          {totalPercentage > 100 && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-error-red border-4 border-neo-black p-4 neo-shadow text-white font-bold uppercase text-center overflow-hidden"
            >
              PERINGATAN: TOTAL PERSENTASE MELEBIHI 100%!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Income Input */}
        <section className="space-y-4">
          <label className="text-xl font-black uppercase block tracking-tight">TOTAL PENDAPATAN (IDR)</label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black">Rp</span>
            <input 
              type="number"
              inputMode="numeric"
              value={income || ''}
              onChange={(e) => setIncome(parseFloat(e.target.value) || 0)}
              className="w-full h-24 bg-white border-4 border-neo-black pl-20 pr-6 text-4xl font-black focus:outline-none neo-shadow transition-shadow"
              placeholder="0"
            />
          </div>
        </section>

        {/* Allocation Cards */}
        <section className="grid gap-6">
          {categories.map((cat) => (
            <div 
              key={cat.id}
              className={`${cat.color} border-4 border-neo-black p-6 neo-shadow flex flex-col justify-between min-h-[140px]`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-black uppercase leading-none">{cat.name}</h3>
                  {cat.isReward && (
                    <span className="inline-block mt-2 px-2 py-0.5 bg-neo-black text-white text-[10px] font-black uppercase tracking-wider">
                      SAFE-TO-SPEND
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <input 
                    type="number"
                    inputMode="numeric"
                    value={cat.percentage}
                    onChange={(e) => handlePercentageChange(cat.id, e.target.value)}
                    className="w-20 bg-white border-2 border-neo-black text-center font-black text-2xl p-2 focus:outline-none"
                  />
                  <span className="font-black text-xl">%</span>
                </div>
              </div>
              <div className="mt-4">
                <p className="text-xs font-bold text-neo-black/60 uppercase">
                  {cat.isReward ? 'Sisa Jajan Aman' : 'Estimasi Alokasi'}
                </p>
                <p className="text-2xl font-black">
                  {formatter.format(income * (cat.percentage / 100))}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Reset Button */}
        <section className="flex justify-center pb-8">
          <button 
            onClick={handleReset}
            className="flex items-center gap-2 px-8 py-4 bg-error-red text-white font-black border-4 border-neo-black neo-shadow active-press uppercase text-lg"
          >
            <Trash2 className="w-5 h-5" strokeWidth={3} />
            HAPUS SEMUA DATA
          </button>
        </section>
      </main>

      {/* Sticky Bottom Nav */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t-4 border-neo-black p-4 px-6 flex flex-col gap-3 z-50 safe-bottom shadow-[0px_-4px_0px_0px_rgba(0,0,0,1)]">
        <div className={`p-3 border-4 border-neo-black flex justify-between items-center mb-1 transition-colors ${totalPercentage > 100 ? 'bg-error-red text-white' : 'bg-neo-black text-white'}`}>
          <span className="font-black uppercase text-sm">Total Alokasi:</span>
          <span className="font-black text-xl">{totalPercentage}%</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <button 
            onClick={handleSave}
            className="w-full bg-neo-black text-primary-yellow font-black py-4 border-4 border-neo-black neo-shadow active-press uppercase tracking-widest flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" strokeWidth={3} />
            SIMPAN
          </button>
          <button 
            onClick={handleShare}
            className="w-full bg-neo-white text-neo-black font-black py-4 border-4 border-neo-black neo-shadow active-press uppercase tracking-widest flex items-center justify-center gap-2"
          >
            {showCopySuccess ? <Check className="w-5 h-5 text-secondary-green" strokeWidth={4} /> : <Share2 className="w-5 h-5" strokeWidth={3} />}
            {showCopySuccess ? 'TERSALIN!' : 'BAGIKAN'}
          </button>
        </div>
      </nav>

      {/* Info Modal */}
      <AnimatePresence>
        {isInfoOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-neo-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white border-4 border-neo-black neo-shadow-lg w-full max-w-md p-6 relative"
            >
              <button 
                onClick={() => setIsInfoOpen(false)}
                className="absolute -top-4 -right-4 bg-error-red text-white border-4 border-neo-black w-10 h-10 flex items-center justify-center font-black neo-shadow active-press"
              >
                <X className="w-6 h-6" strokeWidth={3} />
              </button>
              
              <h2 className="text-2xl font-black uppercase mb-6 border-b-4 border-neo-black pb-2 italic">SMARTSPLIT INFO</h2>
              
              <div className="space-y-6 mb-8 max-h-[60vh] overflow-y-auto pr-2">
                <InfoItem icon={<Percent className="w-6 h-6 text-primary-yellow" />} title="PERSENTASE KUSTOM" desc="Atur alokasi sesuai kebutuhan finansial Anda secara bebas." />
                <InfoItem icon={<Layers className="w-6 h-6 text-secondary-green" />} title="KATEGORI LENGKAP" desc="Sudah termasuk Tabungan, Zakat, hingga Investasi." />
                <InfoItem icon={<PiggyBank className="w-6 h-6 text-blue-500" />} title="SAFE-TO-SPEND" desc="Ketahui sisa uang 'jajan' aman setelah semua pos terpenuhi." />
                <InfoItem icon={<TrendingUp className="w-6 h-6 text-purple-500" />} title="BAGIKAN LANGSUNG" desc="Kirim rincian ke WhatsApp atau simpan ke catatan dengan satu ketukan." />
              </div>

              <div className="pt-4 border-t-4 border-neo-black flex justify-between items-end font-black">
                <div className="text-[10px] uppercase">
                  <p className="opacity-60">Created with Love</p>
                  <p className="text-lg">SMARTSPLIT</p>
                </div>
                <div className="bg-primary-yellow px-3 py-1 border-2 border-neo-black text-sm">
                  v1.0
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function InfoItem({ icon, title, desc }: { icon: ReactNode, title: string, desc: string }) {
  return (
    <div className="flex gap-4 items-start">
      <div className="p-2 border-2 border-neo-black neo-shadow shrink-0 bg-white">
        {icon}
      </div>
      <div>
        <h4 className="font-black uppercase text-sm leading-tight">{title}</h4>
        <p className="text-xs font-bold text-neo-black/60 mt-1">{desc}</p>
      </div>
    </div>
  );
}

