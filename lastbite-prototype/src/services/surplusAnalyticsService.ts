import { LastbiteDatabase } from '../types/entities';

export interface SurplusRuleInsight {
  id: string;
  severity: 'info' | 'warning' | 'positive';
  title: string;
  detail: string;
  recommendation: string;
}

export function computeSurplusAnalytics(db: LastbiteDatabase, merchantId?: string) {
  const logs = merchantId
    ? db.surplusDailyLogs.filter((l) => l.merchantId === merchantId)
    : db.surplusDailyLogs;

  const effectiveLogs = logs.length > 0 ? logs : db.surplusDailyLogs;

  // Peak surplus day
  const highestSurplusDay = [...effectiveLogs].sort((a, b) => b.surplusListed - a.surplusListed)[0];

  // Product sell-through analysis
  const merchantProducts = merchantId
    ? db.products.filter((p) => p.merchantId === merchantId)
    : db.products;

  const productPerformance = merchantProducts.map((p) => {
    const sold = Math.max(0, p.initialStock - p.stock);
    const sellThroughPct = p.initialStock > 0 ? Math.round((sold / p.initialStock) * 100) : 0;
    return {
      productId: p.id,
      name: p.name,
      initialStock: p.initialStock,
      remainingStock: p.stock,
      sold,
      sellThroughPct,
      surplusPrice: p.surplusPrice,
      status: p.status,
    };
  });

  const bestSellingSurplus = [...productPerformance].sort((a, b) => b.sold - a.sold)[0];
  const highestRemainingSurplus = [...productPerformance].sort(
    (a, b) => b.remainingStock - a.remainingStock
  )[0];

  // Pickup completion rate
  const relevantOrders = merchantId
    ? db.orders.filter((o) => o.merchantId === merchantId)
    : db.orders;
  const finalizedOrders = relevantOrders.filter((o) =>
    ['COMPLETED', 'CANCELLED', 'EXPIRED'].includes(o.status)
  );
  const completedCount = relevantOrders.filter((o) => o.status === 'COMPLETED').length;
  const pickupCompletionRate =
    finalizedOrders.length > 0 ? Math.round((completedCount / finalizedOrders.length) * 100) : 100;

  // Category breakdown
  const categoryBreakdown = db.categories.map((cat) => {
    const prodIds = new Set(
      merchantProducts.filter((p) => p.categoryId === cat.id).map((p) => p.id)
    );
    const ordersCount = db.orderItems
      .filter((oi) => prodIds.has(oi.productId))
      .reduce((sum, oi) => sum + oi.quantity, 0);
    return {
      category: cat.name,
      packs: ordersCount,
    };
  });

  // Rule-Based Insights (explicitly NOT claiming trained ML prediction)
  const avgWeekendSurplus =
    effectiveLogs
      .filter((l) => ['Jum', 'Sab', 'Min'].includes(l.day))
      .reduce((s, l) => s + l.surplusListed, 0) / 3;
  const avgWeekdaySurplus =
    effectiveLogs
      .filter((l) => ['Sen', 'Sel', 'Rab', 'Kam'].includes(l.day))
      .reduce((s, l) => s + l.surplusListed, 0) / 4;

  const insights: SurplusRuleInsight[] = [];

  if (highestSurplusDay) {
    insights.push({
      id: 'rule_peak_day',
      severity: 'warning',
      title: `Surplus Tertinggi Terjadi pada Hari ${highestSurplusDay.day}`,
      detail: `Tercatat ${highestSurplusDay.surplusListed} paket surplus dari ${highestSurplusDay.produced} unit produksi (${Math.round(
        (highestSurplusDay.surplusListed / highestSurplusDay.produced) * 100
      )}% rasio surplus).`,
      recommendation:
        'Pertimbangkan penyesuaian batch produksi sore sebesar 8–12% atau publikasikan listing LASTBITE 1 jam lebih awal pada hari puncak.',
    });
  }

  if (avgWeekendSurplus > avgWeekdaySurplus * 1.25) {
    insights.push({
      id: 'rule_weekend_spike',
      severity: 'info',
      title: 'Pola Kenaikan Surplus Akhir Pekan (Jumat–Minggu)',
      detail: `Rata-rata surplus akhir pekan (${avgWeekendSurplus.toFixed(
        1
      )} paket/hari) lebih tinggi dibanding hari kerja (${avgWeekdaySurplus.toFixed(1)} paket/hari).`,
      recommendation:
        'Aktifkan paket bundling keluarga (Surprise Box) pada Jumat–Minggu untuk mempercepat serapan stok sebelum jam tutup.',
    });
  }

  if (bestSellingSurplus) {
    insights.push({
      id: 'rule_top_seller',
      severity: 'positive',
      title: `Serapan Surplus Terbaik: ${bestSellingSurplus.name}`,
      detail: `Berhasil terjual ${bestSellingSurplus.sold} dari ${bestSellingSurplus.initialStock} paket (${bestSellingSurplus.sellThroughPct}% sell-through).`,
      recommendation:
        'Pertahankan rentang diskon 45–55% dan jendela pickup sore hari karena terbukti paling diminati pelanggan Denpasar.',
    });
  }

  if (highestRemainingSurplus && highestRemainingSurplus.remainingStock >= 5) {
    insights.push({
      id: 'rule_donation_fallback',
      severity: 'info',
      title: `Sisa Stok Tinggi pada ${highestRemainingSurplus.name}`,
      detail: `Masih tersisa ${highestRemainingSurplus.remainingStock} paket yang belum terpesan.`,
      recommendation:
        'Jika 60 menit menjelang tutup masih tersisa, alihkan sebagian stok yang aman ke Food Donation Channel untuk mitra sosial Denpasar.',
    });
  }

  return {
    dailyLogs: effectiveLogs,
    highestSurplusDay,
    bestSellingSurplus,
    highestRemainingSurplus,
    pickupCompletionRate,
    productPerformance,
    categoryBreakdown,
    insights,
  };
}
