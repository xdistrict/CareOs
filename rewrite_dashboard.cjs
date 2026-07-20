const fs = require('fs');
let code = fs.readFileSync('src/components/DashboardOverview.tsx', 'utf8');

// I'll rewrite the entire DashboardOverview.tsx
const newCode = `import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { dbService } from '../lib/dbService';
import { 
  Users, Calendar, TrendingUp, CreditCard, 
  Activity, Clock, ChevronRight, CheckCircle2, AlertCircle, ArrowUpRight, ArrowDownRight, ClipboardList
} from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar 
} from 'recharts';
import EmptyState from './EmptyState';

const revenueData = [
  { name: 'Mon', current: 4000, previous: 2400 },
  { name: 'Tue', current: 3000, previous: 1398 },
  { name: 'Wed', current: 2000, previous: 9800 },
  { name: 'Thu', current: 2780, previous: 3908 },
  { name: 'Fri', current: 1890, previous: 4800 },
  { name: 'Sat', current: 2390, previous: 3800 },
  { name: 'Sun', current: 3490, previous: 4300 },
];

export default function DashboardOverview() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState({
    patients: 0, appointments: 0, revenue: 0, pendingTasks: 0
  });
  const [appointments, setAppointments] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const patients = await dbService.getPatients();
        const apts = await dbService.getAppointments();
        const invs = await dbService.getInvoices();
        const logs = await dbService.getAuditLogs();

        const today = new Date().toISOString().split('T')[0];
        const todaysApts = apts.filter(a => a.date.startsWith(today));
        const todaysRev = invs.filter(i => i.date.startsWith(today)).reduce((sum, inv) => sum + inv.totalAmount, 0);

        setMetrics({
          patients: patients.length,
          appointments: todaysApts.length,
          revenue: todaysRev,
          pendingTasks: todaysApts.filter(a => a.status === 'Scheduled').length
        });

        setAppointments(todaysApts.slice(0, 5));
        setActivities(logs.slice(0, 6));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const statCards = [
    { title: "Total Patients", value: metrics.patients.toLocaleString(), icon: Users, change: "+12%", trend: "up", color: "blue" },
    { title: "Today's Appointments", value: metrics.appointments.toString(), icon: Calendar, change: "+4%", trend: "up", color: "indigo" },
    { title: "Today's Revenue", value: \`₹\${metrics.revenue.toLocaleString()}\`, icon: CreditCard, change: "-2%", trend: "down", color: "teal" },
    { title: "Pending Tasks", value: metrics.pendingTasks.toString(), icon: ClipboardList, change: "8", trend: "neutral", color: "rose" }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-6"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
        <div>
          <motion.h1 variants={itemVariants} className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white tracking-tight">
            Welcome back, {user?.name.split(' ')[0]}
          </motion.h1>
          <motion.p variants={itemVariants} className="text-sm text-slate-500 mt-1">
            Here's what's happening at your clinic today.
          </motion.p>
        </div>
      </div>

      {/* KPI Cards */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {statCards.map((stat, i) => (
          <div key={i} className="premium-card p-5 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div className={\`p-3 rounded-2xl bg-\${stat.color}-50 dark:bg-\${stat.color}-500/10 text-\${stat.color}-600 dark:text-\${stat.color}-400 ring-1 ring-\${stat.color}-500/20\`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <div className={\`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full \${stat.trend === 'up' ? 'text-emerald-700 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-500/10' : stat.trend === 'down' ? 'text-rose-700 bg-rose-50 dark:text-rose-400 dark:bg-rose-500/10' : 'text-slate-700 bg-slate-100 dark:text-slate-400 dark:bg-slate-800'}\`}>
                {stat.trend === 'up' ? <ArrowUpRight className="w-3 h-3" /> : stat.trend === 'down' ? <ArrowDownRight className="w-3 h-3" /> : null}
                {stat.change}
              </div>
            </div>
            <div>
              <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.title}</h3>
              <p className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white mt-1">
                {stat.value}
              </p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Charts & Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Chart */}
        <motion.div variants={itemVariants} className="lg:col-span-2 premium-card p-5 sm:p-6 flex flex-col min-h-[400px]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Revenue Overview</h3>
              <p className="text-xs text-slate-500 mt-1">Current week vs previous week</p>
            </div>
          </div>
          <div className="flex-1 w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorPrev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" opacity={0.5} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dx={-10} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="previous" stroke="#94a3b8" strokeWidth={2} fillOpacity={1} fill="url(#colorPrev)" />
                <Area type="monotone" dataKey="current" stroke="#4f46e5" strokeWidth={2} fillOpacity={1} fill="url(#colorCurrent)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div variants={itemVariants} className="premium-card p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Recent Activity</h3>
            <button className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:underline">View All</button>
          </div>
          <div className="flex-1 relative">
            <div className="absolute top-0 bottom-0 left-[15px] w-px bg-slate-200 dark:bg-slate-800"></div>
            <div className="space-y-6">
              {activities.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">No recent activity</div>
              ) : (
                activities.map((act, i) => (
                  <div key={act.id} className="relative flex gap-4 items-start">
                    <div className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-brand-500 ring-4 ring-white dark:ring-slate-900 z-10"></div>
                    <div className="pl-6 flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">{act.title}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{act.description}</p>
                      <span className="text-[10px] text-slate-400 mt-1 block font-mono">{new Date(act.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>

        {/* Today's Appointments List */}
        <motion.div variants={itemVariants} className="lg:col-span-3 premium-card flex flex-col overflow-hidden">
          <div className="flex items-center justify-between p-5 sm:p-6 border-b border-slate-200/60 dark:border-slate-800/60">
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Today's Appointments</h3>
            <button className="premium-button btn-secondary py-1.5 px-3 text-xs">View Schedule</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200/60 dark:border-slate-800/60">
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Patient Name</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Time</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Doctor</th>
                  <th className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {appointments.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-5 py-12 text-center text-slate-500">
                      <EmptyState icon={Calendar} title="No appointments today" description="Take a break or check back later." />
                    </td>
                  </tr>
                ) : (
                  appointments.map(apt => (
                    <tr key={apt.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">{apt.patientName || 'Unknown'}</div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="text-sm font-mono text-slate-600 dark:text-slate-300">{apt.time}</div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-300 flex items-center justify-center text-xs font-bold">
                            {(apt.doctorName || 'D')[0]}
                          </div>
                          <span className="text-sm text-slate-700 dark:text-slate-300">{apt.doctorName || 'Unassigned'}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 whitespace-nowrap text-right">
                        <span className={\`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border \${
                          apt.status === 'Completed' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          apt.status === 'Checked In' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                          'bg-slate-100 text-slate-700 border-slate-200'
                        }\`}>
                          {apt.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
`
fs.writeFileSync('src/components/DashboardOverview.tsx', newCode);
