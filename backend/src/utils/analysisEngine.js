/**
 * Generate AI insights dari data
 * (Smart logic tanpa API eksternal)
 */

export const generateInsights = (filteredData, allData, filterDesa = 'Semua Desa') => {
  if (!filteredData || filteredData.length === 0) {
    return {
      summary: 'Tidak ada data untuk dianalisis',
      highlight: 'Silakan unggah data CSV terlebih dahulu',
      action: 'Klik tombol Upload CSV untuk memulai',
      riskLevel: 'NONE'
    };
  }

  // Calculate metrics
  const totalKerugian = filteredData.reduce((acc, curr) => acc + curr.kerugian, 0);
  const avgKerugian = totalKerugian / filteredData.length;
  const maxKerugian = Math.max(...filteredData.map(d => d.kerugian));
  const minKerugian = Math.min(...filteredData.map(d => d.kerugian));
  
  // Categorize count
  const kategoriCount = {
    'Berat': filteredData.filter(d => d.kategori === 'Berat').length,
    'Sedang': filteredData.filter(d => d.kategori === 'Sedang').length,
    'Ringan': filteredData.filter(d => d.kategori === 'Ringan').length
  };

  // Find worst desa
  const desaAnalysis = {};
  filteredData.forEach(d => {
    if (!desaAnalysis[d.desa]) {
      desaAnalysis[d.desa] = { total: 0, count: 0, berat: 0 };
    }
    desaAnalysis[d.desa].total += d.kerugian;
    desaAnalysis[d.desa].count += 1;
    if (d.kategori === 'Berat') desaAnalysis[d.desa].berat += 1;
  });

  const worstDesa = Object.entries(desaAnalysis).sort((a, b) => b[1].total - a[1].total)[0];
  
  // Determine risk level and recommendations
  let riskLevel = 'LOW';
  let actionPriority = 'NORMAL';
  
  if (kategoriCount['Berat'] > 0) {
    riskLevel = 'HIGH';
    actionPriority = 'URGENT';
  }
  if (kategoriCount['Sedang'] > filteredData.length * 0.5) {
    riskLevel = 'MEDIUM';
    actionPriority = 'HIGH';
  }

  // Generate summary
  const summary = `Menampilkan ${filteredData.length} data UMKM ${
    filterDesa !== 'Semua Desa' ? `di ${filterDesa}` : 'di seluruh wilayah'
  }. Total kerugian mencapai Rp ${(totalKerugian / 1000000).toFixed(0)}M.`;

  // Generate highlight
  let highlight = '';
  if (kategoriCount['Berat'] > 0) {
    highlight = `⚠️ ${kategoriCount['Berat']} UMKM kategori BERAT membutuhkan perhatian prioritas.`;
  } else if (kategoriCount['Sedang'] > 0) {
    highlight = `${kategoriCount['Sedang']} UMKM kategori SEDANG, rata-rata kerugian Rp ${(avgKerugian / 1000000).toFixed(1)}M per unit.`;
  } else {
    highlight = `Semua UMKM kategori RINGAN dengan rata-rata kerugian Rp ${(avgKerugian / 1000000).toFixed(1)}M.`;
  }

  // Generate action recommendation
  let action = '';
  switch (actionPriority) {
    case 'URGENT':
      action = `PRIORITAS: Fokus pada ${kategoriCount['Berat']} UMKM berat di ${worstDesa[0]}. Alokasikan bantuan modal untuk pemulihan aset.`;
      break;
    case 'HIGH':
      action = `Strategi dukungan mencakup pelatihan ulang dan akses modal untuk kategori sedang. Fokus pada desa ${worstDesa[0]} dengan total kerugian terbesar.`;
      break;
    default:
      action = `Fokus pada pemulihan aset ringan. Program pendampingan bisnis rekomendasi untuk kategori ringan-sedang.`;
  }

  return {
    summary,
    highlight,
    action,
    riskLevel,
    metrics: {
      totalKerugian,
      avgKerugian,
      maxKerugian,
      minKerugian,
      kategoriCount,
      worstDesaName: worstDesa[0],
      worstDesaLoss: worstDesa[1].total
    }
  };
};

/**
 * Generate detailed analysis report
 */
export const generateDetailedAnalysis = (data) => {
  const analysis = {
    totalData: data.length,
    totalKerugian: data.reduce((acc, curr) => acc + curr.kerugian, 0),
    
    byCategory: {
      Berat: data.filter(d => d.kategori === 'Berat').length,
      Sedang: data.filter(d => d.kategori === 'Sedang').length,
      Ringan: data.filter(d => d.kategori === 'Ringan').length
    },
    
    byDesa: {},
    byJenis: {},
    
    topAffected: [],
    statistik: {}
  };

  // By Desa
  data.forEach(d => {
    if (!analysis.byDesa[d.desa]) {
      analysis.byDesa[d.desa] = { count: 0, total: 0, avg: 0 };
    }
    analysis.byDesa[d.desa].count += 1;
    analysis.byDesa[d.desa].total += d.kerugian;
  });

  // Calculate avg by desa
  Object.keys(analysis.byDesa).forEach(key => {
    analysis.byDesa[key].avg = analysis.byDesa[key].total / analysis.byDesa[key].count;
  });

  // By Jenis
  data.forEach(d => {
    if (!analysis.byJenis[d.jenis]) {
      analysis.byJenis[d.jenis] = { count: 0, total: 0 };
    }
    analysis.byJenis[d.jenis].count += 1;
    analysis.byJenis[d.jenis].total += d.kerugian;
  });

  // Top 5 affected UMKM
  analysis.topAffected = [...data]
    .sort((a, b) => b.kerugian - a.kerugian)
    .slice(0, 5)
    .map(d => ({ nama: d.nama, kerugian: d.kerugian, desa: d.desa, kategori: d.kategori }));

  // Statistics
  const kerugianArray = data.map(d => d.kerugian).sort((a, b) => a - b);
  const median = kerugianArray.length % 2 === 0 
    ? (kerugianArray[kerugianArray.length / 2 - 1] + kerugianArray[kerugianArray.length / 2]) / 2 
    : kerugianArray[Math.floor(kerugianArray.length / 2)];

  analysis.statistik = {
    total: analysis.totalKerugian,
    mean: analysis.totalKerugian / data.length,
    median: median,
    min: Math.min(...kerugianArray),
    max: Math.max(...kerugianArray),
    stdDev: calculateStdDev(kerugianArray)
  };

  return analysis;
};

/**
 * Calculate standard deviation
 */
const calculateStdDev = (arr) => {
  const mean = arr.reduce((a, b) => a + b) / arr.length;
  const variance = arr.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / arr.length;
  return Math.sqrt(variance);
};
