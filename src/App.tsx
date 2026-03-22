import React, { useState, useMemo, useEffect } from 'react';
import { 
  Tent, Warehouse, Lightbulb, Calendar as CalendarIcon, Users, TrendingUp, 
  Package, CheckCircle2, Clock, Menu, X, LayoutDashboard, LogOut, 
  ChevronRight, ArrowRight, Phone, Mail, MapPin, Star, Bell, 
  Download, FileText, Table, Edit2, Save, Trash2, Plus, Filter,
  Check, AlertCircle, Search, MoreVertical
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

import { Renta, Servicio, Cliente, Notificacion } from './types';
import { SERVICIOS, INITIAL_RENTAS, INITIAL_CLIENTES, INITIAL_NOTIFICACIONES } from './constants';

// --- Utils ---

const exportToPDF = (title: string, headers: string[], data: any[][]) => {
  const doc = new jsPDF();
  doc.text(title, 14, 15);
  (doc as any).autoTable({
    head: [headers],
    body: data,
    startY: 20,
  });
  doc.save(`${title.toLowerCase().replace(/\s/g, '_')}.pdf`);
};

const exportToExcel = (title: string, data: any[]) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Data");
  XLSX.writeFile(workbook, `${title.toLowerCase().replace(/\s/g, '_')}.xlsx`);
};

// --- Components ---

const Modal = ({ isOpen, onClose, title, children }: { isOpen: boolean; onClose: () => void; title: string; children: React.ReactNode }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-[2rem] w-full max-w-2xl overflow-hidden shadow-2xl"
      >
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-xl font-bold text-slate-900">{title}</h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        <div className="p-8 max-h-[80vh] overflow-y-auto">
          {children}
        </div>
      </motion.div>
    </div>
  );
};

const Navbar = ({ 
  setView, 
  currentView,
  adminTab,
  setAdminTab,
  notificaciones,
  markAllAsRead
}: { 
  setView: (v: 'client' | 'admin') => void;
  currentView: 'client' | 'admin';
  adminTab: string;
  setAdminTab: (t: string) => void;
  notificaciones: Notificacion[];
  markAllAsRead: () => void;
}) => {
  const [showNotifs, setShowNotifs] = useState(false);
  const unreadCount = notificaciones.filter(n => !n.leida).length;

  return (
    <nav className="bg-slate-950 text-white sticky top-0 z-50 border-b border-white/10 backdrop-blur-md bg-opacity-90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={() => setView('client')}>
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <Tent className="text-white" size={24} />
            </div>
            <span className="text-xl font-bold tracking-tighter uppercase">
              Ortiz <span className="text-blue-500">Estructuras</span>
            </span>
          </div>

          <div className="hidden lg:flex items-center space-x-8">
            {currentView === 'client' ? (
              <>
                <a href="#inicio" className="text-sm font-medium hover:text-blue-400 transition-colors">Inicio</a>
                <a href="#nosotros" className="text-sm font-medium hover:text-blue-400 transition-colors">Nosotros</a>
                <a href="#servicios" className="text-sm font-medium hover:text-blue-400 transition-colors">Servicios</a>
                <a href="#agenda" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full text-sm font-bold transition-all shadow-lg shadow-blue-600/20">RESERVAR</a>
                <button 
                  onClick={() => setView('admin')}
                  className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest border border-white/20 px-4 py-2.5 rounded-full hover:bg-white/10 transition-all text-blue-400 border-blue-400/30"
                >
                  <LayoutDashboard size={14} />
                  <span>Admin</span>
                </button>
              </>
            ) : (
              <>
                <div className="flex space-x-4">
                  {['dashboard', 'rentas', 'agenda', 'clientes'].map((tab) => (
                    <button 
                      key={tab}
                      onClick={() => setAdminTab(tab)}
                      className={`text-xs font-bold uppercase tracking-widest px-3 py-2 rounded-lg transition-all ${adminTab === tab ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setView('client')}
                  className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest border border-white/20 px-4 py-2.5 rounded-full hover:bg-red-500/20 transition-all text-red-400 border-red-400/30"
                >
                  <LogOut size={14} />
                  <span>Salir</span>
                </button>
              </>
            )}
            
            <div className="flex items-center space-x-4 border-l border-white/10 pl-8">
              <div className="relative">
                <button onClick={() => setShowNotifs(!showNotifs)} className="relative p-2 hover:bg-white/5 rounded-full transition-colors">
                  <Bell size={20} />
                  {unreadCount > 0 && (
                    <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-slate-950">
                      {unreadCount}
                    </span>
                  )}
                </button>
                <AnimatePresence>
                  {showNotifs && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      className="absolute right-0 mt-4 w-80 bg-white rounded-2xl shadow-2xl overflow-hidden text-slate-900 border border-slate-100"
                    >
                      <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                        <span className="font-bold">Notificaciones</span>
                        <button onClick={markAllAsRead} className="text-xs text-blue-600 font-bold hover:underline">Marcar leídas</button>
                      </div>
                      <div className="max-h-[300px] overflow-y-auto">
                        {notificaciones.length === 0 ? (
                          <div className="p-8 text-center text-slate-400 text-sm">No hay notificaciones</div>
                        ) : (
                          notificaciones.map(n => (
                            <div key={n.id} className={`p-4 border-b border-slate-50 flex space-x-3 ${!n.leida ? 'bg-blue-50/50' : ''}`}>
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${n.tipo === 'nueva_renta' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                                {n.tipo === 'nueva_renta' ? <Package size={14} /> : <CheckCircle2 size={14} />}
                              </div>
                              <div>
                                <p className="text-sm font-medium leading-tight">{n.mensaje}</p>
                                <p className="text-[10px] text-slate-400 mt-1">{format(new Date(n.fecha), 'PPp', { locale: es })}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          <div className="lg:hidden flex items-center space-x-4">
            <div className="relative">
              <button onClick={() => setShowNotifs(!showNotifs)} className="relative p-2 hover:bg-white/5 rounded-full transition-colors">
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="absolute top-0 right-0 w-4 h-4 bg-red-500 text-[8px] font-bold flex items-center justify-center rounded-full border-2 border-slate-950">
                    {unreadCount}
                  </span>
                )}
              </button>
              <AnimatePresence>
                {showNotifs && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, x: 20 }}
                    animate={{ opacity: 1, y: 0, x: 0 }}
                    exit={{ opacity: 0, y: 10, x: 20 }}
                    className="absolute -right-2 mt-4 w-[calc(100vw-2rem)] max-w-[320px] bg-white rounded-2xl shadow-2xl overflow-hidden text-slate-900 border border-slate-100 z-[100]"
                  >
                    <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                      <span className="font-bold text-sm">Notificaciones</span>
                      <button onClick={markAllAsRead} className="text-[10px] text-blue-600 font-bold hover:underline">Marcar leídas</button>
                    </div>
                    <div className="max-h-[350px] overflow-y-auto">
                      {notificaciones.length === 0 ? (
                        <div className="p-8 text-center text-slate-400 text-xs">No hay notificaciones</div>
                      ) : (
                        notificaciones.map(n => (
                          <div key={n.id} className={`p-4 border-b border-slate-50 flex space-x-3 transition-colors hover:bg-slate-50 ${!n.leida ? 'bg-blue-50/50' : ''}`}>
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${n.tipo === 'nueva_renta' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                              {n.tipo === 'nueva_renta' ? <Package size={14} /> : <CheckCircle2 size={14} />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-xs font-semibold text-slate-900 leading-tight mb-1">{n.mensaje}</p>
                              <p className="text-[10px] text-slate-400 flex items-center">
                                <Clock size={10} className="mr-1" />
                                {format(new Date(n.fecha), 'PPp', { locale: es })}
                              </p>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

const BottomNav = ({ setView, currentView, adminTab, setAdminTab }: { setView: (v: 'client' | 'admin') => void; currentView: 'client' | 'admin'; adminTab: string; setAdminTab: (t: string) => void }) => {
  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-lg border-t border-white/10 z-50 px-6 py-3 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
      <div className="flex justify-between items-center">
        {currentView === 'client' ? (
          <>
            <a href="#inicio" className="flex flex-col items-center space-y-1 text-slate-400 hover:text-blue-500 transition-colors">
              <Tent size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Inicio</span>
            </a>
            <a href="#servicios" className="flex flex-col items-center space-y-1 text-slate-400 hover:text-blue-500 transition-colors">
              <Warehouse size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Servicios</span>
            </a>
            <a href="#agenda" className="flex flex-col items-center space-y-1 text-slate-400 hover:text-blue-500 transition-colors">
              <CalendarIcon size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Agenda</span>
            </a>
            <button onClick={() => setView('admin')} className="flex flex-col items-center space-y-1 text-blue-400">
              <LayoutDashboard size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Admin</span>
            </button>
          </>
        ) : (
          <>
            <button onClick={() => setAdminTab('dashboard')} className={`flex flex-col items-center space-y-1 transition-colors ${adminTab === 'dashboard' ? 'text-blue-500' : 'text-slate-400'}`}>
              <TrendingUp size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Panel</span>
            </button>
            <button onClick={() => setAdminTab('rentas')} className={`flex flex-col items-center space-y-1 transition-colors ${adminTab === 'rentas' ? 'text-blue-500' : 'text-slate-400'}`}>
              <Package size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Rentas</span>
            </button>
            <button onClick={() => setAdminTab('agenda')} className={`flex flex-col items-center space-y-1 transition-colors ${adminTab === 'agenda' ? 'text-blue-500' : 'text-slate-400'}`}>
              <CalendarIcon size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Agenda</span>
            </button>
            <button onClick={() => setAdminTab('clientes')} className={`flex flex-col items-center space-y-1 transition-colors ${adminTab === 'clientes' ? 'text-blue-500' : 'text-slate-400'}`}>
              <Users size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Clientes</span>
            </button>
            <button onClick={() => setView('client')} className="flex flex-col items-center space-y-1 text-red-400">
              <LogOut size={20} />
              <span className="text-[10px] font-bold uppercase tracking-tighter">Salir</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const Calendar = ({ selectedDate, onSelectDate, rentas }: { selectedDate: Date; onSelectDate: (d: Date) => void; rentas: Renta[] }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const renderHeader = () => (
    <div className="flex justify-between items-center mb-6">
      <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
        <ChevronRight className="rotate-180" size={20} />
      </button>
      <h3 className="text-lg font-bold text-slate-900 capitalize">
        {format(currentMonth, 'MMMM yyyy', { locale: es })}
      </h3>
      <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
        <ChevronRight size={20} />
      </button>
    </div>
  );

  const renderDays = () => {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return (
      <div className="grid grid-cols-7 mb-2">
        {days.map(d => <div key={d} className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">{d}</div>)}
      </div>
    );
  };

  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, 'd');
        const cloneDay = day;
        const isSelected = isSameDay(day, selectedDate);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const hasRenta = rentas.some(r => isSameDay(parseISO(r.fecha), cloneDay));

        days.push(
          <div
            key={day.toString()}
            className={`relative h-14 flex items-center justify-center cursor-pointer transition-all rounded-xl
              ${!isCurrentMonth ? 'text-slate-300' : 'text-slate-900'}
              ${isSelected ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'hover:bg-slate-50'}
            `}
            onClick={() => onSelectDate(cloneDay)}
          >
            <span className="text-sm font-bold">{formattedDate}</span>
            {hasRenta && !isSelected && (
              <span className="absolute bottom-2 w-1 h-1 bg-blue-500 rounded-full" />
            )}
          </div>
        );
        day = addDays(day, 1);
      }
      rows.push(<div key={day.toString()} className="grid grid-cols-7 gap-1">{days}</div>);
      days = [];
    }
    return <div className="space-y-1">{rows}</div>;
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
      {renderHeader()}
      {renderDays()}
      {renderCells()}
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'client' | 'admin'>('client');
  const [adminTab, setAdminTab] = useState('dashboard');
  const [rentas, setRentas] = useState<Renta[]>(INITIAL_RENTAS);
  const [clientes, setClientes] = useState<Cliente[]>(INITIAL_CLIENTES);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>(INITIAL_NOTIFICACIONES);
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editingType, setEditingType] = useState<'renta' | 'cliente' | null>(null);

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addType, setAddType] = useState<'renta' | 'cliente' | null>(null);

  const [selectedDate, setSelectedDate] = useState(new Date());

  // --- Handlers ---

  const handleAddRenta = (newRenta: Omit<Renta, 'id' | 'estatus'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const renta: Renta = { ...newRenta, id, estatus: 'Pendiente' };
    setRentas([renta, ...rentas]);
    
    // Update client rental count if exists
    setClientes(prev => prev.map(c => c.id === newRenta.clienteId ? { ...c, totalRentas: c.totalRentas + 1 } : c));

    // Add notification
    const notif: Notificacion = {
      id: `n${Date.now()}`,
      mensaje: `Nueva solicitud de renta: ${newRenta.clienteNombre}`,
      fecha: new Date().toISOString(),
      leida: false,
      tipo: 'nueva_renta'
    };
    setNotificaciones([notif, ...notificaciones]);
    setIsAddModalOpen(false);
  };

  const handleAddCliente = (newCliente: Omit<Cliente, 'id' | 'totalRentas'>) => {
    const id = `c${Math.random().toString(36).substr(2, 5)}`;
    const cliente: Cliente = { ...newCliente, id, totalRentas: 0 };
    setClientes([cliente, ...clientes]);
    setIsAddModalOpen(false);
  };

  const handleUpdateItem = (updatedItem: any) => {
    if (editingType === 'renta') {
      setRentas(rentas.map(r => r.id === updatedItem.id ? updatedItem : r));
    } else if (editingType === 'cliente') {
      setClientes(clientes.map(c => c.id === updatedItem.id ? updatedItem : c));
    }
    setIsEditModalOpen(false);
  };

  const markAllAsRead = () => {
    setNotificaciones(notificaciones.map(n => ({ ...n, leida: true })));
  };

  // --- Render Sections ---

  const Dashboard = () => {
    const totalVentas = rentas.reduce((acc, r) => acc + r.monto, 0);
    const rentasNuevas = rentas.filter(r => r.estatus === 'Pendiente').length;
    
    const stats = [
      { label: 'Ventas Totales', value: `$${totalVentas.toLocaleString()}`, icon: TrendingUp, color: 'text-amber-500', bg: 'bg-amber-50' },
      { label: 'Rentas Activas', value: rentas.filter(r => r.estatus === 'Montaje').length, icon: Package, color: 'text-blue-600', bg: 'bg-blue-50' },
      { label: 'Nuevos Pedidos', value: rentasNuevas, icon: Clock, color: 'text-slate-600', bg: 'bg-slate-100' },
      { label: 'Clientes Totales', value: clientes.length, icon: Users, color: 'text-blue-800', bg: 'bg-blue-50' },
    ];

    return (
      <div className="space-y-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <div key={i} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center space-x-4">
              <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center`}>
                <stat.icon className={stat.color} size={28} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-slate-900">{stat.value}</p>
              </div>
            </div>
          ))}
        </div>
        
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold mb-6">Rentas Recientes</h3>
            <div className="space-y-4">
              {rentas.slice(0, 5).map(r => (
                <div key={r.id} className="flex items-center justify-between p-4 hover:bg-slate-50 rounded-2xl transition-colors">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold">{r.clienteNombre.charAt(0)}</div>
                    <div>
                      <p className="font-bold text-sm">{r.clienteNombre}</p>
                      <p className="text-xs text-slate-400">{r.servicio}</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${r.estatus === 'Pendiente' ? 'bg-orange-50 text-orange-600' : 'bg-blue-50 text-blue-600'}`}>
                    {r.estatus}
                  </span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-bold mb-6">Próximos Eventos</h3>
            <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} rentas={rentas} />
          </div>
        </div>
      </div>
    );
  };

  const TableSection = ({ 
    title, 
    headers, 
    data, 
    onEdit, 
    onAdd,
    onExportPDF, 
    onExportExcel 
  }: { 
    title: string; 
    headers: string[]; 
    data: any[]; 
    onEdit: (item: any) => void;
    onAdd: () => void;
    onExportPDF: () => void;
    onExportExcel: () => void;
  }) => (
    <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
      <div className="p-8 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <div className="flex items-center space-x-2">
          <button onClick={onExportPDF} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500" title="Exportar PDF">
            <FileText size={20} />
          </button>
          <button onClick={onExportExcel} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500" title="Exportar Excel">
            <Table size={20} />
          </button>
          <button onClick={onAdd} className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center space-x-2 hover:bg-blue-700 transition-colors">
            <Plus size={16} />
            <span>Nuevo</span>
          </button>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
              {headers.map(h => <th key={h} className="p-6">{h}</th>)}
              <th className="p-6">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {data.map((item, i) => (
              <tr key={i} className="hover:bg-slate-50/50 transition-colors">
                {Object.values(item).slice(1, headers.length + 1).map((val: any, j) => (
                  <td key={j} className="p-6">
                    {typeof val === 'number' && val > 1000 ? `$${val.toLocaleString()}` : String(val)}
                  </td>
                ))}
                <td className="p-6">
                  <button onClick={() => onEdit(item)} className="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors">
                    <Edit2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden">
      <Navbar 
        setView={setView} 
        currentView={view} 
        adminTab={adminTab} 
        setAdminTab={setAdminTab}
        notificaciones={notificaciones}
        markAllAsRead={markAllAsRead}
      />

      <main className="lg:pb-0">
        <AnimatePresence mode="wait">
          {view === 'client' ? (
            <motion.div key="client" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Client View Content */}
              <section id="inicio" className="relative h-[85vh] bg-slate-950 flex items-center justify-center text-center text-white px-4 overflow-hidden">
                <div className="absolute inset-0 opacity-40">
                  <img src="https://carpasycubiertasortiz.com/2.jpg" alt="Hero" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/40 to-slate-950" />
                </div>
                <div className="relative max-w-4xl z-10">
                  <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
                    <span className="text-blue-500 font-black tracking-[0.3em] uppercase text-sm mb-4 block">Excelencia en Eventos</span>
                    <h1 className="text-5xl lg:text-8xl font-black mb-8 leading-tight">Eventos que <br /><span className="text-blue-500">Inspiran.</span></h1>
                    <p className="text-xl text-slate-300 mb-12 max-w-2xl mx-auto font-medium">Carpas de lujo y estructuras industriales de primer nivel para los momentos más importantes de tu vida y negocio.</p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                      <a href="#agenda" className="w-full sm:w-auto bg-blue-600 px-12 py-5 rounded-2xl font-black text-lg hover:bg-blue-700 transition-all shadow-2xl shadow-blue-600/40">RESERVAR AHORA</a>
                      <a href="#nosotros" className="w-full sm:w-auto bg-white/10 backdrop-blur-md border border-white/20 px-12 py-5 rounded-2xl font-black text-lg hover:bg-white/20 transition-all">CONÓCENOS</a>
                    </div>
                  </motion.div>
                </div>
              </section>

              <section id="nosotros" className="py-32 bg-white overflow-hidden">
                <div className="max-w-7xl mx-auto px-4">
                  <div className="grid lg:grid-cols-2 gap-20 items-center">
                    <div className="relative">
                      <div className="absolute -top-10 -left-10 w-64 h-64 bg-blue-50 rounded-[4rem] -z-10" />
                      <img src="https://carpasycubiertasortiz.com/4.jpg" alt="Nosotros" className="rounded-[3rem] shadow-2xl" referrerPolicy="no-referrer" />
                      <div className="absolute -bottom-10 -right-10 bg-slate-900 text-white p-10 rounded-[2.5rem] shadow-2xl max-w-xs border-b-4 border-amber-500">
                        <p className="text-4xl font-black text-amber-500 mb-2">15+</p>
                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Años de experiencia en el mercado mexicano</p>
                      </div>
                    </div>
                    <div>
                      <span className="text-blue-600 font-bold tracking-widest uppercase text-xs mb-4 block">Nuestra Historia</span>
                      <h2 className="text-5xl font-black text-slate-900 mb-8 leading-tight">Pasión por la <span className="text-blue-600">Perfección</span> en cada Estructura.</h2>
                      <p className="text-lg text-slate-500 mb-8 leading-relaxed">En Carpas y Estructuras Ortiz, no solo instalamos lonas; creamos espacios seguros y elegantes. Nuestra trayectoria nos ha permitido trabajar con las empresas más importantes del país, garantizando siempre la máxima seguridad técnica y un diseño impecable.</p>
                      <div className="grid sm:grid-cols-2 gap-8">
                        <div className="flex items-start space-x-4">
                          <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center shrink-0">
                            <Check className="text-blue-600" size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 mb-1">Seguridad Total</h4>
                            <p className="text-sm text-slate-500">Cálculos estructurales certificados.</p>
                          </div>
                        </div>
                        <div className="flex items-start space-x-4">
                          <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center shrink-0">
                            <Star className="text-amber-500" size={24} />
                          </div>
                          <div>
                            <h4 className="font-bold text-slate-900 mb-1">Diseño Premium</h4>
                            <p className="text-sm text-slate-500">Estética impecable para eventos.</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section id="servicios" className="py-32 bg-slate-900 text-white overflow-hidden">
                <div className="max-w-7xl mx-auto px-4">
                  <div className="text-center mb-20">
                    <span className="text-amber-500 font-bold tracking-widest uppercase text-xs mb-4 block">Nuestras Soluciones</span>
                    <h2 className="text-5xl font-black mb-6">Infraestructura para <span className="text-blue-500">Grandes Ideas.</span></h2>
                    <p className="text-slate-400 max-w-2xl mx-auto">Ofrecemos una amplia gama de estructuras diseñadas para adaptarse a cualquier necesidad, desde eventos íntimos hasta operaciones industriales masivas.</p>
                  </div>
                  <div className="grid md:grid-cols-3 gap-8">
                    {SERVICIOS.map((s, i) => (
                      <motion.div 
                        key={s.id}
                        whileHover={{ y: -10 }}
                        className="bg-white/5 backdrop-blur-sm border border-white/10 p-10 rounded-[3rem] hover:bg-white/10 transition-all group"
                      >
                        <div className="w-16 h-16 bg-blue-600/20 text-blue-500 rounded-2xl flex items-center justify-center mb-8 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          {s.id === 'lujo' ? <Tent size={32} /> : s.id === 'industrial' ? <Warehouse size={32} /> : <Lightbulb size={32} />}
                        </div>
                        <h3 className="text-2xl font-bold mb-4">{s.nombre}</h3>
                        <p className="text-slate-400 mb-8 leading-relaxed">{s.descripcion}</p>
                        <div className="flex items-center text-amber-500 font-bold">
                          <span>Desde ${s.precioBase.toLocaleString()}</span>
                          <ChevronRight size={16} className="ml-2" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </section>

              <section id="agenda" className="py-32 bg-slate-50 overflow-hidden">
                <div>
                  <h2 className="text-4xl font-black mb-8">Agenda tu Fecha</h2>
                  <p className="text-slate-500 mb-12">Selecciona un día en el calendario y completa tus datos para recibir una cotización inmediata.</p>
                  <Calendar selectedDate={selectedDate} onSelectDate={setSelectedDate} rentas={rentas} />
                </div>
                <div className="bg-white p-10 rounded-[2.5rem] shadow-xl border border-slate-100">
                  <h3 className="text-2xl font-bold mb-8">Datos de Reserva</h3>
                  <form className="space-y-6" onSubmit={(e) => {
                    e.preventDefault();
                    const target = e.target as any;
                    handleAddRenta({
                      clienteNombre: target.nombre.value,
                      clienteId: 'c_new',
                      servicio: target.servicio.value,
                      fecha: format(selectedDate, 'yyyy-MM-dd'),
                      monto: SERVICIOS.find(s => s.nombre === target.servicio.value)?.precioBase || 0
                    });
                    alert('¡Reserva solicitada!');
                  }}>
                    <input name="nombre" required placeholder="Nombre completo" className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
                    <select name="servicio" className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500">
                      {SERVICIOS.map(s => <option key={s.id}>{s.nombre}</option>)}
                    </select>
                    <div className="p-4 bg-blue-50 rounded-2xl text-blue-700 font-bold text-center">
                      Fecha seleccionada: {format(selectedDate, 'PPP', { locale: es })}
                    </div>
                    <button type="submit" className="w-full bg-blue-600 text-white py-5 rounded-2xl font-black hover:bg-blue-700 transition-all">SOLICITAR RENTA</button>
                  </form>
                </div>
              </section>
              <footer className="bg-slate-950 text-white pt-20 pb-40 lg:pb-20 border-t border-white/5">
                <div className="max-w-7xl mx-auto px-4">
                  <div className="grid md:grid-cols-4 gap-12 mb-16">
                    <div className="col-span-2">
                      <div className="flex items-center space-x-2 mb-6">
                        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                          <Tent className="text-white" size={18} />
                        </div>
                        <span className="text-xl font-bold tracking-tighter uppercase">Ortiz <span className="text-blue-500">Estructuras</span></span>
                      </div>
                      <p className="text-slate-400 max-w-sm mb-8">Líderes en renta de carpas y estructuras para eventos de alto nivel en todo México. Calidad, seguridad y diseño en cada montaje.</p>
                      <div className="flex space-x-4">
                        {[Phone, Mail, MapPin].map((Icon, i) => (
                          <div key={i} className="w-10 h-10 bg-white/5 rounded-full flex items-center justify-center hover:bg-blue-600 transition-all cursor-pointer">
                            <Icon size={18} />
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-bold mb-6">Navegación</h4>
                      <ul className="space-y-4 text-slate-400">
                        <li><a href="#inicio" className="hover:text-blue-400 transition-colors">Inicio</a></li>
                        <li><a href="#nosotros" className="hover:text-blue-400 transition-colors">Nosotros</a></li>
                        <li><a href="#servicios" className="hover:text-blue-400 transition-colors">Servicios</a></li>
                        <li><a href="#agenda" className="hover:text-blue-400 transition-colors">Agenda</a></li>
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-bold mb-6">Administración</h4>
                      <ul className="space-y-4 text-slate-400">
                        <li><button onClick={() => setView('admin')} className="hover:text-blue-400 transition-colors">Panel Admin</button></li>
                        <li><button onClick={() => setView('admin')} className="hover:text-blue-400 transition-colors">Reportes</button></li>
                        <li><button onClick={() => setView('admin')} className="hover:text-blue-400 transition-colors">Clientes</button></li>
                      </ul>
                    </div>
                  </div>
                  <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-500 text-xs">
                    <p>© 2026 Carpas y Estructuras Ortiz. Todos los derechos reservados.</p>
                    <div className="flex space-x-6">
                      <a href="#" className="hover:text-white transition-colors">Privacidad</a>
                      <a href="#" className="hover:text-white transition-colors">Términos</a>
                    </div>
                  </div>
                </div>
              </footer>
            </motion.div>
          ) : (
            <motion.div key="admin" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="p-8 pb-32 lg:pb-8 max-w-7xl mx-auto">
              {adminTab === 'dashboard' && <Dashboard />}
              {adminTab === 'rentas' && (
                <TableSection 
                  title="Historial de Rentas" 
                  headers={['Cliente', 'Servicio', 'Fecha', 'Estatus', 'Monto']} 
                  data={rentas} 
                  onEdit={(item) => { setEditingItem(item); setEditingType('renta'); setIsEditModalOpen(true); }}
                  onAdd={() => { setAddType('renta'); setIsAddModalOpen(true); }}
                  onExportPDF={() => exportToPDF('Reporte de Rentas', ['Cliente', 'Servicio', 'Fecha', 'Estatus', 'Monto'], rentas.map(r => [r.clienteNombre, r.servicio, r.fecha, r.estatus, r.monto]))}
                  onExportExcel={() => exportToExcel('Rentas', rentas)}
                />
              )}
              {adminTab === 'clientes' && (
                <TableSection 
                  title="Directorio de Clientes" 
                  headers={['Nombre', 'Email', 'Teléfono', 'Rentas']} 
                  data={clientes} 
                  onEdit={(item) => { setEditingItem(item); setEditingType('cliente'); setIsEditModalOpen(true); }}
                  onAdd={() => { setAddType('cliente'); setIsAddModalOpen(true); }}
                  onExportPDF={() => exportToPDF('Directorio de Clientes', ['Nombre', 'Email', 'Teléfono', 'Rentas'], clientes.map(c => [c.nombre, c.email, c.telefono, c.totalRentas]))}
                  onExportExcel={() => exportToExcel('Clientes', clientes)}
                />
              )}
              {adminTab === 'agenda' && (
                <div className="space-y-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-black">Rentas Pendientes</h2>
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => exportToPDF('Agenda Pendiente', ['Cliente', 'Servicio', 'Fecha'], rentas.filter(r => r.estatus === 'Pendiente').map(r => [r.clienteNombre, r.servicio, r.fecha]))} 
                        className="p-2 hover:bg-white rounded-xl transition-colors text-slate-500 shadow-sm border border-slate-100"
                      >
                        <FileText size={20} />
                      </button>
                      <button 
                        onClick={() => exportToExcel('Agenda_Pendiente', rentas.filter(r => r.estatus === 'Pendiente'))} 
                        className="p-2 hover:bg-white rounded-xl transition-colors text-slate-500 shadow-sm border border-slate-100"
                      >
                        <Table size={20} />
                      </button>
                    </div>
                  </div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {rentas.filter(r => r.estatus === 'Pendiente').map(r => (
                      <div key={r.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                          <div className="w-12 h-12 bg-orange-50 text-orange-600 rounded-2xl flex items-center justify-center font-bold">{r.clienteNombre.charAt(0)}</div>
                          <span className="text-[10px] font-bold uppercase bg-orange-50 text-orange-600 px-2 py-1 rounded-md">Pendiente</span>
                        </div>
                        <h4 className="font-bold text-lg mb-1">{r.clienteNombre}</h4>
                        <p className="text-sm text-slate-400 mb-4">{r.servicio}</p>
                        <div className="flex items-center text-xs text-slate-500 mb-6">
                          <CalendarIcon size={14} className="mr-2" />
                          {format(parseISO(r.fecha), 'PPP', { locale: es })}
                        </div>
                        <div className="flex space-x-2">
                          <button onClick={() => handleUpdateItem({ ...r, estatus: 'Confirmado' })} className="flex-1 bg-blue-600 text-white py-2 rounded-xl text-xs font-bold hover:bg-blue-700 transition-colors">Confirmar</button>
                          <button onClick={() => handleUpdateItem({ ...r, estatus: 'Cancelado' })} className="flex-1 bg-slate-100 text-slate-600 py-2 rounded-xl text-xs font-bold hover:bg-slate-200 transition-colors">Rechazar</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title={`Editar ${editingType === 'renta' ? 'Renta' : 'Cliente'}`}>
        {editingItem && (
          <form className="space-y-6" onSubmit={(e) => {
            e.preventDefault();
            const target = e.target as any;
            const updated = { ...editingItem };
            if (editingType === 'renta') {
              updated.clienteNombre = target.nombre.value;
              updated.estatus = target.estatus.value;
              updated.monto = Number(target.monto.value);
              updated.fecha = target.fecha.value;
            } else {
              updated.nombre = target.nombre.value;
              updated.email = target.email.value;
              updated.telefono = target.telefono.value;
            }
            handleUpdateItem(updated);
          }}>
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Nombre</label>
              <input name="nombre" defaultValue={editingType === 'renta' ? editingItem.clienteNombre : editingItem.nombre} className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
            </div>
            {editingType === 'renta' ? (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Fecha</label>
                  <input name="fecha" type="date" defaultValue={editingItem.fecha} className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Estatus</label>
                  <select name="estatus" defaultValue={editingItem.estatus} className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500">
                    {['Pendiente', 'Confirmado', 'Montaje', 'Finalizado', 'Cancelado'].map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Monto</label>
                  <input name="monto" type="number" defaultValue={editingItem.monto} className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Email</label>
                  <input name="email" defaultValue={editingItem.email} className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Teléfono</label>
                  <input name="telefono" defaultValue={editingItem.telefono} className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
                </div>
              </>
            )}
            <div className="flex space-x-4 pt-4">
              <button type="button" onClick={() => setIsEditModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-colors">Cancelar</button>
              <button type="submit" className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">Guardar Cambios</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title={`Nueva ${addType === 'renta' ? 'Renta' : 'Cliente'}`}>
        <form className="space-y-6" onSubmit={(e) => {
          e.preventDefault();
          const target = e.target as any;
          if (addType === 'renta') {
            const clienteSeleccionado = clientes.find(c => c.id === target.clienteId.value);
            handleAddRenta({
              clienteNombre: clienteSeleccionado?.nombre || 'Cliente Desconocido',
              clienteId: target.clienteId.value,
              servicio: target.servicio.value,
              fecha: target.fecha.value,
              monto: Number(target.monto.value)
            });
          } else {
            handleAddCliente({
              nombre: target.nombre.value,
              email: target.email.value,
              telefono: target.telefono.value
            });
          }
        }}>
          {addType === 'renta' ? (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Cliente</label>
                <select name="clienteId" className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500">
                  {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Servicio</label>
                <select name="servicio" className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500">
                  {SERVICIOS.map(s => <option key={s.id} value={s.nombre}>{s.nombre}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Fecha</label>
                <input name="fecha" type="date" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Monto</label>
                <input name="monto" type="number" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Nombre Completo</label>
                <input name="nombre" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Email</label>
                <input name="email" type="email" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Teléfono</label>
                <input name="telefono" required className="w-full p-4 bg-slate-50 rounded-2xl border-none focus:ring-2 focus:ring-blue-500" />
              </div>
            </>
          )}
          <div className="flex space-x-4 pt-4">
            <button type="button" onClick={() => setIsAddModalOpen(false)} className="flex-1 bg-slate-100 text-slate-600 py-4 rounded-2xl font-bold hover:bg-slate-200 transition-colors">Cancelar</button>
            <button type="submit" className="flex-1 bg-blue-600 text-white py-4 rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-600/20">Crear Registro</button>
          </div>
        </form>
      </Modal>

      <BottomNav 
        setView={setView} 
        currentView={view} 
        adminTab={adminTab} 
        setAdminTab={setAdminTab} 
      />
    </div>
  );
}
