import React, { useState, useMemo, useRef, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { LayoutDashboard, UploadCloud, FileSpreadsheet, Filter, Search, Menu, TrendingUp, AlertTriangle, Banknote, Bot, Loader2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Info } from 'lucide-react';

// API Base URL - Works both locally and in production
const API_BASE = import.meta.env.PROD 
  ? `${window.location.origin}/api` 
  : 'http://localhost:5000/api';

// --- TIPE DATA ---
type UmkmData = {
  id: number;
  nama: string;
  nik: string;
  desa: string;
  jenis: string;
  kerugian: number;
  kerugianFormatted?: string;
  kategori: 'Ringan' | 'Sedang' | 'Berat';
  status: string;
};

// --- DATA DUMMY (Syamtalira Bayu Context) ---
const INITIAL_DATA: UmkmData[] = [
  { id: 1, nama: "Kopi Gampong", nik: "1103045506900001", desa: "Pulo Blang", jenis: "Kuliner", kerugian: 15000000, kategori: "Sedang", status: "Proses" },
  { id: 2, nama: "UD. Tani Makmur", nik: "11030420018500", desa: "Beunot", jenis: "Pertanian", kerugian: 45000000, kategori: "Berat", status: "Menunggu" },
  { id: 3, nama: "Bengkel Roda Dua", nik: "1103041212880002", desa: "Blang Awe", jenis: "Jasa", kerugian: 8500000, kategori: "Ringan", status: "Selesai" },
  { id: 4, nama: "Keripik Suka Maju", nik: "110304550690000112", desa: "Pulo Blang", jenis: "Produksi", kerugian: 12000000, kategori: "Sedang", status: "Proses" },
  { id: 5, nama: "Toko Kelontong Berkah", nik: "1103040101900003", desa: "Keude Bayu", jenis: "Perdagangan", kerugian: 85000000, kategori: "Berat", status: "Menunggu" },
  { id: 6, nama: "Pangkas Rambut Gaya", nik: "1103040202950004", desa: "Ulee Gampong", jenis: "Jasa", kerugian: 2500000, kategori: "Ringan", status: "Selesai" },
  { id: 7, nama: "Warung Nasi Bu Siti", nik: "1103040303800005", desa: "Keude Bayu", jenis: "Kuliner", kerugian: 25000000, kategori: "Sedang", status: "Proses" },
  { id: 8, nama: "Toko Bangunan Jaya", nik: "11030404047500", desa: "Beunot", jenis: "Perdagangan", kerugian: 120000000, kategori: "Berat", status: "Menunggu" },
];

const COLORS = ['#3B82F6', '#F59E0B', '#10B981', '#6366F1', '#EC4899'];

// --- UTILS FORMATTER ---
const formatRupiah = (num: number) => {
  if (isNaN(num)) return "Rp 0";
  if (num >= 1000000000) return `Rp ${(num / 1000000000).toFixed(1)} M`;
  if (num >= 1000000) return `Rp ${(num / 1000000).toFixed(1)} Jt`;
  return `Rp ${num.toLocaleString('id-ID')}`;
};

export default function AnalyticsDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isUploading, setIsUploading] = useState(false);
  const [dataSet, setDataSet] = useState<UmkmData[]>(INITIAL_DATA);
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter State
  const [filterDesa, setFilterDesa] = useState<string>("Semua Desa");
  const [searchTerm, setSearchTerm] = useState("");
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // --- HANDLE FILE UPLOAD WITH API ---
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      console.log('No file selected');
      return;
    }

    console.log('File selected:', file.name, file.size, file.type);
    setIsLoadingFile(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);

      console.log('Sending to:', `${API_BASE}/upload`);
      
      const response = await fetch(`${API_BASE}/upload`, {
        method: 'POST',
        body: formData
      });

      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);

      if (data.success && data.data?.data) {
        const processedData = data.data.data.map((item: any) => ({
          id: item.id || Math.random(),
          nama: item.nama || '',
          nik: item.nik || '',
          desa: item.desa || '',
          jenis: item.jenis || '',
          kerugian: parseInt(item.kerugian) || 0,
          kategori: item.kategori || 'Ringan',
          status: item.status || 'Proses'
        }));
        
        setDataSet(processedData);
        setIsUploading(false);
        setActiveTab('dashboard');
        setFilterDesa("Semua Desa");
        alert(`✅ Berhasil memuat ${data.data.totalRecords} data UMKM!`);
      } else {
        console.error('Upload failed:', data);
        alert(`❌ Error: ${data.message || "Format CSV tidak sesuai atau kosong."}`);
      }
    } catch (err) {
      console.error('Upload error:', err);
      const errorMsg = err instanceof Error ? err.message : String(err);
      alert(`❌ Error upload: ${errorMsg}\n\nPastikan:\n1. Backend sudah running di http://localhost:5000\n2. File adalah CSV\n3. File tidak kosong`);
    } finally {
      setIsLoadingFile(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // --- FILTERING LOGIC ---
  const uniqueDesa: string[] = useMemo(() => {
    const desaSet = new Set(dataSet.map(d => d.desa));
    return ["Semua Desa", ...Array.from(desaSet).sort()];
  }, [dataSet]);

  const filteredData = useMemo(() => {
    let data = dataSet;
    
    // 1. Filter by Dropdown Desa (Dashboard & Data View)
    if (filterDesa !== "Semua Desa") {
      data = data.filter(d => d.desa === filterDesa);
    }

    // 2. Filter by Search (Data View)
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      data = data.filter(d => 
        d.nama.toLowerCase().includes(lower) || 
        d.nik.includes(lower) ||
        d.desa.toLowerCase().includes(lower)
      );
    }
    
    return data;
  }, [dataSet, filterDesa, searchTerm]);

  // Reset pagination when filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [filterDesa, searchTerm]);

  // --- PAGINATION LOGIC ---
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // --- METRICS CALCULATION (Based on filteredData) ---
  const metrics = useMemo(() => {
    const totalKerugian = filteredData.reduce((acc, curr) => acc + curr.kerugian, 0);
    const totalUnit = filteredData.length;
    const avgKerugian = totalUnit > 0 ? totalKerugian / totalUnit : 0;
    const desaTerdampak = new Set(filteredData.map(d => d.desa)).size;
    return { totalKerugian, totalUnit, avgKerugian, desaTerdampak };
  }, [filteredData]);

  const chartDesa = useMemo(() => {
    const result: Record<string, number> = {};
    filteredData.forEach(d => { result[d.desa] = (result[d.desa] || 0) + d.kerugian; });
    return Object.keys(result).map(key => ({ name: key, value: result[key] }));
  }, [filteredData]);

  const chartJenis = useMemo(() => {
    const result: Record<string, number> = {};
    filteredData.forEach(d => { result[d.jenis] = (result[d.jenis] || 0) + 1; });
    return Object.keys(result).map(key => ({ name: key, value: result[key] }));
  }, [filteredData]);

  const aiInsight = useMemo(() => {
    const sortedDesa = [...chartDesa].sort((a, b) => b.value - a.value);
    const worstDesa = sortedDesa.length > 0 ? sortedDesa[0].name : "-";
    return {
      summary: `Menampilkan ${metrics.totalUnit} data UMKM ${filterDesa !== "Semua Desa" ? `di ${filterDesa}` : ""}.`,
      highlight: `Kerugian akumulatif mencapai ${formatRupiah(metrics.totalKerugian)}.`,
      action: metrics.avgKerugian > 20000000 ? "Perlu prioritas bantuan modal." : "Fokus pada pemulihan aset ringan."
    };
  }, [chartDesa, metrics, filterDesa]);

  // --- RENDER HELPERS ---
  const getNikColorClass = (nik: string) => {
    if (nik.length > 16) return "bg-rose-100 text-rose-700 border-rose-200 font-bold";
    if (nik.endsWith("00")) return "bg-amber-100 text-amber-700 border-amber-200 font-bold";
    if (nik.length === 16) return "bg-emerald-100 text-emerald-700 border-emerald-200";
    return "text-slate-600";
  };

  const getNikStatusText = (nik: string) => {
    if (nik.length > 16) return "Kelebihan Digit";
    if (nik.endsWith("00")) return "Indikasi Pembulatan";
    if (nik.length === 16) return "Valid";
    return "Format Tidak Standar";
  };

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-800">
      
      {/* --- MODAL UPLOAD --- */}
      {isUploading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={() => !isLoadingFile && setIsUploading(false)}></div>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md relative z-10 overflow-hidden animate-in zoom-in-95 duration-200">
            {isLoadingFile && (
              <div className="absolute inset-0 bg-white/80 z-20 flex flex-col items-center justify-center">
                <Loader2 className="animate-spin text-blue-600 mb-2" size={40} />
                <p className="text-sm font-semibold text-slate-600">Memproses Data...</p>
              </div>
            )}
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 border border-blue-100 shadow-sm">
                <FileSpreadsheet size={32} />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Upload Data CSV</h3>
              <p className="text-slate-500 text-sm mt-2 mb-6">
                File CSV harus memiliki kolom:<br/>
                <b>Nama Usaha</b> (atau Nama, Nama UMKM) dan <b>Kerugian</b> (atau Jumlah Kerugian)
                <br/><span className="text-xs text-slate-400 mt-2 block">Kolom lain seperti NIK, Desa, Jenis, dll akan otomatis terdeteksi</span>
              </p>
              <label className="block w-full border-2 border-dashed border-slate-300 rounded-xl p-8 text-center hover:border-blue-500 hover:bg-blue-50 transition-all cursor-pointer group">
                <input type="file" accept=".csv" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                <UploadCloud className="mx-auto text-slate-400 group-hover:text-blue-600 transition-colors" size={40} />
                <span className="block mt-2 text-sm font-medium text-slate-600 group-hover:text-blue-700">Pilih File CSV</span>
              </label>
            </div>
            <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end">
              <button onClick={() => setIsUploading(false)} className="px-4 py-2 text-slate-600 font-medium hover:bg-slate-200 rounded-lg transition-colors text-sm">Batal</button>
            </div>
          </div>
        </div>
      )}

      {/* --- SIDEBAR --- */}
      <aside className={`fixed inset-y-0 left-0 z-50 bg-slate-900 text-slate-300 transition-all duration-300 flex flex-col shadow-xl ${sidebarOpen ? 'w-64' : 'w-20'} hidden md:flex`}>
        <div className="h-16 flex items-center justify-center border-b border-slate-800">
          <div className="font-bold text-white text-xl flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/30">AD</div>
            {sidebarOpen && "Ardi Data analis"}
          </div>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <NavItem icon={LayoutDashboard} label="Dashboard" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} isOpen={sidebarOpen} />
          <NavItem icon={Bot} label="AI Insight" active={activeTab === 'insight'} onClick={() => setActiveTab('insight')} isOpen={sidebarOpen} />
          <NavItem icon={FileSpreadsheet} label="Data Mentah" active={activeTab === 'data'} onClick={() => setActiveTab('data')} isOpen={sidebarOpen} />
          <div className="mt-8 pt-4 border-t border-slate-800">
             <button onClick={() => setIsUploading(true)} className={`w-full flex items-center p-3 rounded-xl transition-all bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:shadow-lg ${!sidebarOpen && 'justify-center'}`}>
                <UploadCloud size={20} />
                {sidebarOpen && <span className="ml-3 font-medium text-sm">Upload CSV</span>}
              </button>
          </div>
        </nav>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${sidebarOpen ? 'md:ml-64' : 'md:ml-20'}`}>
        {/* Header */}
        <header className="h-16 bg-white/80 backdrop-blur-md sticky top-0 z-40 border-b border-slate-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500 hidden md:block"><Menu size={20} /></button>
            <div>
              <h1 className="text-lg font-bold text-slate-800">Analisis Dampak Banjir</h1>
              <span className="text-xs text-slate-500">Kec. Syamtalira Bayu</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* GLOBAL FILTER DESA */}
            <div className="flex items-center bg-slate-100 rounded-lg px-3 py-1.5 border border-slate-200">
              <Filter size={14} className="text-slate-500 mr-2" />
              <select 
                value={filterDesa} 
                onChange={(e) => setFilterDesa(e.target.value)}
                className="bg-transparent border-none text-sm font-medium text-slate-700 focus:outline-none cursor-pointer max-w-[100px] md:max-w-none truncate"
              >
                {uniqueDesa.map(desa => (
                  <option key={desa} value={desa}>{desa}</option>
                ))}
              </select>
            </div>
            
            <button onClick={() => setIsUploading(true)} className="md:hidden p-2 text-blue-600 bg-blue-50 rounded-full"><UploadCloud size={20}/></button>
          </div>
        </header>

        <main className="p-4 md:p-8 space-y-6 md:space-y-8 pb-24 md:pb-8">
          
          {/* DASHBOARD TAB */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              
              {/* AI Insight */}
              <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-1 shadow-lg">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white border border-white/20">
                  <div className="flex items-start gap-4">
                    <Bot size={28} className="text-yellow-300 shrink-0" />
                    <div>
                      <h3 className="font-bold text-lg mb-1">AI Insight ({filterDesa})</h3>
                      <p className="text-blue-100 text-sm mb-2">{aiInsight.summary} {aiInsight.highlight}</p>
                      <div className="bg-black/20 rounded-lg p-2 px-3 text-sm font-medium border-l-4 border-yellow-400 inline-block">
                        Rekomendasi: {aiInsight.action}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <MetricCard label="Total Kerugian" value={formatRupiah(metrics.totalKerugian)} sub={filterDesa} icon={Banknote} color="rose"/>
                <MetricCard label="UMKM Terdampak" value={metrics.totalUnit} sub="Unit Usaha" icon={AlertTriangle} color="amber"/>
                <MetricCard label="Rata-rata" value={formatRupiah(metrics.avgKerugian)} sub="Per Unit" icon={TrendingUp} color="blue"/>
              </div>

              {/* Charts */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-6">Kerugian per Wilayah</h3>
                  <div className="h-[350px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartDesa} margin={{ bottom: 60 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} angle={-45} textAnchor="end" height={80} tick={{fill: '#64748B', fontSize: 11}} />
                        <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748B', fontSize: 11}} tickFormatter={(val) => `${val/1000000}jt`} />
                        <Tooltip contentStyle={{borderRadius: '12px', border: 'none'}} formatter={(val: number) => formatRupiah(val)} />
                        <Bar dataKey="value" fill="#3B82F6" radius={[6, 6, 0, 0]} maxBarSize={60} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col">
                  <h3 className="font-bold text-slate-800 mb-2">Sebaran Sektor</h3>
                  <div className="flex-1 min-h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={chartJenis} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                          {chartJenis.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend verticalAlign="bottom" height={80} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* AI INSIGHT TAB */}
          {activeTab === 'insight' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* Main AI Insight Card */}
              <div className="bg-gradient-to-r from-indigo-600 to-blue-600 rounded-2xl p-1 shadow-lg">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white border border-white/20">
                  <div className="flex items-start gap-4">
                    <Bot size={32} className="text-yellow-300 shrink-0" />
                    <div>
                      <h3 className="font-bold text-xl mb-2">Analisis AI ({filterDesa})</h3>
                      <p className="text-blue-100 text-sm mb-3">{aiInsight.summary} {aiInsight.highlight}</p>
                      <div className="bg-black/20 rounded-lg p-3 px-4 text-sm font-medium border-l-4 border-yellow-400">
                        <span className="text-yellow-300 font-bold">Rekomendasi:</span> {aiInsight.action}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Breakdown */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Category Distribution */}
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <AlertTriangle size={18} className="text-amber-500" />
                    Distribusi Tingkat Kerusakan
                  </h3>
                  <div className="space-y-3">
                    {['Berat', 'Sedang', 'Ringan'].map((kategori) => {
                      const count = filteredData.filter(d => d.kategori === kategori).length;
                      const percentage = filteredData.length > 0 ? (count / filteredData.length * 100).toFixed(1) : '0';
                      const colors: Record<string, string> = {
                        Berat: 'bg-rose-500',
                        Sedang: 'bg-amber-500',
                        Ringan: 'bg-emerald-500'
                      };
                      return (
                        <div key={kategori}>
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-medium text-slate-700">{kategori}</span>
                            <span className="text-slate-500">{count} UMKM ({percentage}%)</span>
                          </div>
                          <div className="w-full bg-slate-100 rounded-full h-2">
                            <div
                              className={`${colors[kategori]} h-2 rounded-full transition-all duration-500`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Top Affected Businesses */}
                <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                    <TrendingUp size={18} className="text-rose-500" />
                    5 UMKM Paling Terdampak
                  </h3>
                  <div className="space-y-2">
                    {[...filteredData]
                      .sort((a, b) => b.kerugian - a.kerugian)
                      .slice(0, 5)
                      .map((umkm, idx) => (
                        <div key={umkm.id} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <span className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold ${
                              idx === 0 ? 'bg-rose-100 text-rose-600' : 'bg-slate-200 text-slate-600'
                            }`}>{idx + 1}</span>
                            <div>
                              <p className="font-medium text-slate-800 text-sm">{umkm.nama}</p>
                              <p className="text-xs text-slate-500">{umkm.desa}</p>
                            </div>
                          </div>
                          <span className="text-rose-600 font-semibold text-sm">{formatRupiah(umkm.kerugian)}</span>
                        </div>
                      ))}
                    {filteredData.length === 0 && (
                      <p className="text-slate-400 text-sm text-center py-4">Tidak ada data</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Statistics Summary */}
              <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm">
                <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <Banknote size={18} className="text-blue-500" />
                  Ringkasan Statistik
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-slate-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-slate-800">{metrics.totalUnit}</p>
                    <p className="text-xs text-slate-500 mt-1">Total UMKM</p>
                  </div>
                  <div className="bg-rose-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-rose-600">{formatRupiah(metrics.totalKerugian)}</p>
                    <p className="text-xs text-slate-500 mt-1">Total Kerugian</p>
                  </div>
                  <div className="bg-amber-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-amber-600">{formatRupiah(metrics.avgKerugian)}</p>
                    <p className="text-xs text-slate-500 mt-1">Rata-rata Kerugian</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <p className="text-2xl font-bold text-blue-600">{metrics.desaTerdampak}</p>
                    <p className="text-xs text-slate-500 mt-1">Desa Terdampak</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DATA TAB */}
          {activeTab === 'data' && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden animate-in fade-in">
               <div className="p-6 border-b border-slate-100 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-bold text-slate-800">Data UMKM ({filteredData.length})</h3>
                      <p className="text-xs text-slate-500">Filter aktif: {filterDesa}</p>
                    </div>
                    <button onClick={() => setIsUploading(true)} className="text-blue-600 text-sm font-medium hover:underline flex items-center gap-1">
                      <UploadCloud size={16}/> Upload Baru
                    </button>
                  </div>
                  
                  {/* SEARCH BAR */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16}/>
                    <input 
                      type="text" 
                      placeholder="Cari Nama, NIK, atau Desa..." 
                      className="w-full pl-9 pr-4 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
               </div>

               <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm text-slate-600">
                    <thead className="bg-slate-50 text-xs uppercase font-bold text-slate-500">
                      <tr>
                        <th className="px-6 py-4">No</th>
                        <th className="px-6 py-4">Nama Pemilik</th>
                        <th className="px-6 py-4">NIK Pemilik</th>
                        <th className="px-6 py-4">Desa</th>
                        <th className="px-6 py-4">Jenis</th>
                        <th className="px-6 py-4">Kerugian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {paginatedData.map((row, index) => (
                        <tr key={row.id} className="hover:bg-slate-50">
                          <td className="px-6 py-4 text-slate-400">{(currentPage - 1) * itemsPerPage + index + 1}</td>
                          <td className="px-6 py-4 font-medium text-slate-800">{row.nama}</td>
                          
                          {/* KOLOM NIK DENGAN VALIDASI WARNA */}
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className={`px-2 py-0.5 rounded text-xs border w-fit font-mono ${getNikColorClass(row.nik)}`}>
                                {row.nik}
                              </span>
                              {(row.nik.length > 16 || row.nik.endsWith('00')) && (
                                <span className="text-[10px] mt-0.5 text-slate-400">{getNikStatusText(row.nik)}</span>
                              )}
                            </div>
                          </td>
                          
                          <td className="px-6 py-4">{row.desa}</td>
                          <td className="px-6 py-4"><span className="px-2 py-1 bg-slate-100 rounded text-xs">{row.jenis}</span></td>
                          <td className="px-6 py-4 text-rose-600 font-medium">
                            {row.kerugianFormatted ? (
                              <div className="flex flex-col">
                                <span className="text-base">{row.kerugianFormatted.split(' (')[0]}</span>
                                {row.kerugianFormatted.includes('(') && (
                                  <span className="text-xs text-slate-400">{row.kerugianFormatted.split(' (')[1].replace(')', '')}</span>
                                )}
                              </div>
                            ) : (
                              formatRupiah(row.kerugian)
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                 </table>
               </div>

               {/* PAGINATION CONTROLS */}
               <div className="p-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
                 <span className="text-xs text-slate-500 hidden md:inline">
                   Menampilkan {(currentPage - 1) * itemsPerPage + 1} - {Math.min(currentPage * itemsPerPage, filteredData.length)} dari {filteredData.length} data
                 </span>
                 
                 <div className="flex items-center gap-1 mx-auto md:mx-0">
                   <button 
                    onClick={() => setCurrentPage(1)} 
                    disabled={currentPage === 1}
                    className="p-2 rounded hover:bg-white hover:shadow-sm disabled:opacity-30 transition-all"
                   >
                     <ChevronsLeft size={16}/>
                   </button>
                   <button 
                    onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))} 
                    disabled={currentPage === 1}
                    className="p-2 rounded hover:bg-white hover:shadow-sm disabled:opacity-30 transition-all"
                   >
                     <ChevronLeft size={16}/>
                   </button>
                   
                   {/* Page Numbers */}
                   <div className="flex gap-1 px-2">
                     {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                       let pageNum = currentPage;
                       if (totalPages <= 5) pageNum = i + 1;
                       else if (currentPage < 3) pageNum = i + 1;
                       else if (currentPage > totalPages - 2) pageNum = totalPages - 4 + i;
                       else pageNum = currentPage - 2 + i;

                       return (
                         <button
                           key={pageNum}
                           onClick={() => setCurrentPage(pageNum)}
                           className={`w-8 h-8 flex items-center justify-center rounded text-xs font-medium transition-all ${
                             currentPage === pageNum 
                             ? 'bg-blue-600 text-white shadow-md' 
                             : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                           }`}
                         >
                           {pageNum}
                         </button>
                       );
                     })}
                   </div>

                   <button 
                    onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))} 
                    disabled={currentPage === totalPages}
                    className="p-2 rounded hover:bg-white hover:shadow-sm disabled:opacity-30 transition-all"
                   >
                     <ChevronRight size={16}/>
                   </button>
                   <button 
                    onClick={() => setCurrentPage(totalPages)} 
                    disabled={currentPage === totalPages}
                    className="p-2 rounded hover:bg-white hover:shadow-sm disabled:opacity-30 transition-all"
                   >
                     <ChevronsRight size={16}/>
                   </button>
                 </div>
               </div>
               
               {/* LEGEND FOOTER */}
               <div className="bg-slate-50 p-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                 <div>
                    <h5 className="font-bold text-slate-700 mb-2 flex items-center gap-1"><Info size={14}/> Keterangan Validasi NIK</h5>
                    <ul className="space-y-1">
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-emerald-100 border border-emerald-300"></span>
                        <span className="text-slate-600">Hijau: NIK Valid (16 Digit)</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-amber-100 border border-amber-300"></span>
                        <span className="text-slate-600">Kuning: Indikasi Pembulatan Excel (Akhiran '00')</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full bg-rose-100 border border-rose-300"></span>
                        <span className="text-slate-600">Merah: Format Tidak Standar / Kelebihan Digit</span>
                      </li>
                    </ul>
                 </div>
                 <div className="md:text-right text-slate-400">
                    <p>Warna otomatis berdasarkan analisis panjang karakter NIK.</p>
                 </div>
               </div>

            </div>
          )}
        </main>
      </div>

      {/* Mobile Nav */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-40 bg-slate-900/90 backdrop-blur-xl rounded-2xl p-2 flex justify-around shadow-2xl">
        <MobileNavItem icon={LayoutDashboard} active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
        <MobileNavItem icon={Bot} active={activeTab === 'insight'} onClick={() => setActiveTab('insight')} />
        <button onClick={() => setIsUploading(true)} className="bg-blue-600 text-white p-3 rounded-full -mt-6 shadow-lg border-4 border-slate-100"><UploadCloud size={24}/></button>
        <MobileNavItem icon={FileSpreadsheet} active={activeTab === 'data'} onClick={() => setActiveTab('data')} />
      </div>
    </div>
  );
}

// --- SUB KOMPONEN ---
const MetricCard = ({ label, value, sub, icon: Icon, color }: any) => {
  const colors: any = { rose: "bg-rose-50 text-rose-600", amber: "bg-amber-50 text-amber-600", blue: "bg-blue-50 text-blue-600" };
  return (
    <div className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm flex items-start gap-4">
      <div className={`p-3 rounded-xl ${colors[color]}`}><Icon size={24} /></div>
      <div>
        <p className="text-slate-500 text-xs font-bold uppercase">{label}</p>
        <h4 className="text-xl font-bold text-slate-800 mt-1">{value}</h4>
        <p className="text-xs text-slate-400 truncate max-w-[120px]">{sub}</p>
      </div>
    </div>
  );
};

const NavItem = ({ icon: Icon, label, active, onClick, isOpen }: any) => (
  <button onClick={onClick} className={`flex items-center w-full p-3 rounded-lg transition-all ${active ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'} ${!isOpen && 'justify-center'}`}>
    <Icon size={20} /> {isOpen && <span className="ml-3 font-medium text-sm">{label}</span>}
  </button>
);

const MobileNavItem = ({ icon: Icon, active, onClick }: any) => (
  <button onClick={onClick} className={`p-3 ${active ? 'text-blue-400' : 'text-slate-500'}`}><Icon size={24} /></button>
);
