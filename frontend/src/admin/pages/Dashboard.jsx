import React, { useState, useEffect } from 'react';
import Chart from 'react-apexcharts';
import { 
  Users, 
  MousePointer2, 
  Globe, 
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Laptop,
  Smartphone,
  ChevronDown
} from 'lucide-react';
import API from '../../api';

const Dashboard = () => {
  const [traffic, setTraffic] = useState([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState('7d'); // 24h, 7d, 30d, all

  useEffect(() => {
    fetchTraffic();
  }, []);

  const fetchTraffic = async () => {
    try {
      setLoading(true);
      const res = await API.get('/traffic/traffic');
      setTraffic(res.data);
    } catch (err) {
      console.error('Error fetching traffic:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper: Detect Device
  const getDeviceType = (ua) => {
    if (/mobile/i.test(ua)) return 'Mobile';
    if (/tablet/i.test(ua)) return 'Tablet';
    return 'Desktop';
  };

  // Processing Data
  const now = new Date();
  const filterByTime = (data) => {
    if (timeframe === 'all') return data;
    const limit = new Date();
    if (timeframe === '24h') limit.setHours(now.getHours() - 24);
    if (timeframe === '7d') limit.setDate(now.getDate() - 7);
    if (timeframe === '30d') limit.setDate(now.getDate() - 30);
    return data.filter(v => new Date(v.timestamp) >= limit);
  };

  const filteredTraffic = filterByTime(traffic);
  
  // Stats
  const totalVisits = filteredTraffic.length;
  const uniqueIPs = new Set(filteredTraffic.map(v => v.ip)).size;
  const todayVisits = traffic.filter(v => 
    new Date(v.timestamp).toDateString() === now.toDateString()
  ).length;

  // Chart: Visits over time (Line)
  const getLineChartData = () => {
    const counts = {};
    filteredTraffic.forEach(v => {
      const date = new Date(v.timestamp).toLocaleDateString();
      counts[date] = (counts[date] || 0) + 1;
    });
    
    // Sort dates
    const sortedDates = Object.keys(counts).sort((a, b) => new Date(a) - new Date(b));
    return {
      categories: sortedDates,
      data: sortedDates.map(d => counts[d])
    };
  };

  // Chart: Top Pages (Bar)
  const getBarChartData = () => {
    const pages = {};
    filteredTraffic.forEach(v => {
      pages[v.url] = (pages[v.url] || 0) + 1;
    });
    
    const sortedPages = Object.entries(pages)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
      
    return {
      labels: sortedPages.map(p => p[0]),
      data: sortedPages.map(p => p[1])
    };
  };

  const lineData = getLineChartData();
  const barData = getBarChartData();

  const lineOptions = {
    chart: { id: 'visits-line', toolbar: { show: false }, zoom: { enabled: false } },
    stroke: { curve: 'smooth', width: 3, colors: ['#00AEEF'] },
    fill: {
      type: 'gradient',
      gradient: { shadeIntensity: 1, opacityFrom: 0.45, opacityTo: 0.05, stops: [20, 100] }
    },
    xaxis: { categories: lineData.categories, labels: { style: { colors: '#64748b' } } },
    yaxis: { labels: { style: { colors: '#64748b' } } },
    grid: { borderColor: 'rgba(226, 232, 240, 0.1)' },
    tooltip: { theme: 'dark' },
    colors: ['#00AEEF']
  };

  const barOptions = {
    chart: { toolbar: { show: false } },
    plotOptions: { bar: { borderRadius: 8, horizontal: true, barHeight: '60%' } },
    dataLabels: { enabled: false },
    xaxis: { categories: barData.labels, labels: { style: { colors: '#64748b' } } },
    yaxis: { labels: { style: { colors: '#64748b' } } },
    colors: ['#1A3668'],
    grid: { show: false }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-blue"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-['Outfit'] text-custom-primary">Tableau de Bord Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Surveillez l'activité et le trafic de votre plateforme.</p>
        </div>
        
        <div className="flex items-center gap-3 bg-white/50 dark:bg-black/20 backdrop-blur-md p-1.5 rounded-2xl border border-gray-200 dark:border-white/10">
          {['24h', '7d', '30d', 'all'].map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all uppercase ${
                timeframe === t 
                  ? 'bg-[#00AEEF] text-white shadow-lg shadow-[#00AEEF]/20' 
                  : 'text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
              }`}
            >
              {t === 'all' ? 'Tout' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Visites Totales', value: totalVisits, icon: MousePointer2, color: 'text-blue-500', bg: 'bg-blue-500/10' },
          { label: "Aujourd'hui", value: todayVisits, icon: Clock, color: 'text-green-500', bg: 'bg-green-500/10' },
          { label: 'Visiteurs Uniques', value: uniqueIPs, icon: Users, color: 'text-purple-500', bg: 'bg-purple-500/10' }
        ].map((stat, i) => (
          <div key={i} className="glass-card p-6 rounded-3xl group">
            <div className="flex justify-between items-start">
              <div className={`p-3 rounded-2xl ${stat.bg} ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <span className="flex items-center text-green-500 text-xs font-bold bg-green-500/10 px-2 py-1 rounded-full">
                <ArrowUpRight size={14} className="mr-1" /> +12%
              </span>
            </div>
            <div className="mt-4">
              <h3 className="text-gray-500 dark:text-gray-400 text-sm font-medium">{stat.label}</h3>
              <p className="text-3xl font-bold mt-1 text-custom-primary">{stat.value.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold flex items-center gap-2">
              <TrendingUp size={18} className="text-[#00AEEF]" />
              Visites dans le temps
            </h3>
          </div>
          <Chart options={lineOptions} series={[{ name: 'Visites', data: lineData.data }]} type="area" height={280} />
        </div>

        <div className="glass-card p-6 rounded-3xl">
          <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold flex items-center gap-2">
              <Layers size={18} className="text-[#1A3668]" />
              Pages les plus visitées
            </h3>
          </div>
          <Chart options={barOptions} series={[{ name: 'Visites', data: barData.data }]} type="bar" height={280} />
        </div>
      </div>

      {/* Detailed Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-white/10 flex justify-between items-center">
          <h3 className="font-bold">Dernières Activités</h3>
          <button className="text-sm text-[#00AEEF] font-bold hover:underline">Voir tout</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 dark:bg-white/5">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Date & Heure</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Adresse IP</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Appareil</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Page</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-white/5">
              {filteredTraffic.slice().reverse().slice(0, 10).map((v, i) => (
                <tr key={i} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                    {new Date(v.timestamp).toLocaleString('fr-FR', { 
                      day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
                    })}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono bg-gray-100 dark:bg-white/10 px-2 py-1 rounded text-gray-500">
                      {v.ip}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      {getDeviceType(v.userAgent) === 'Desktop' ? <Laptop size={14}/> : <Smartphone size={14}/>}
                      {getDeviceType(v.userAgent)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium text-blue-500 hover:underline cursor-pointer">
                      {v.url}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredTraffic.length === 0 && (
                <tr>
                  <td colSpan="4" className="px-6 py-10 text-center text-gray-500">Aucune donnée disponible.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
