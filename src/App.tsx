import React, { useState, useMemo } from 'react';
import { 
  Tent, 
  Warehouse, 
  Lightbulb, 
  Calendar, 
  Users, 
  TrendingUp, 
  Package, 
  CheckCircle2, 
  Clock, 
  Menu, 
  X, 
  LayoutDashboard, 
  LogOut,
  ChevronRight,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  Star
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Renta, Servicio } from './types';
import { SERVICIOS, INITIAL_RENTAS } from './constants';

// --- Components ---

const Navbar = ({ 
  isAdmin, 
  setView, 
  currentView 
}: { 
  isAdmin: boolean; 
  setView: (v: 'client' | 'admin') => void;
  currentView: 'client' | 'admin';
}) => {
  const [isOpen, setIsOpen] = useState(false);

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

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center space-x-8">
            {currentView === 'client' ? (
              <>
                <a href="#inicio" className="text-sm font-medium hover:text-blue-400 transition-colors">Inicio</a>
                <a href="#servicios" className="text-sm font-medium hover:text-blue-400 transition-colors">Servicios</a>
                <a href="#nosotros" className="text-sm font-medium hover:text-blue-400 transition-colors">Nosotros</a>
                <a 
                  href="#agenda" 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-full text-sm font-bold transition-all shadow-lg shadow-blue-600/20"
                >
                  RESERVAR AHORA
                </a>
              </>
            ) : (
              <span className="text-sm font-semibold text-blue-400 uppercase tracking-widest">Panel de Administración</span>
            )}
            
            <button 
              onClick={() => setView(currentView === 'client' ? 'admin' : 'client')}
              className="flex items-center space-x-2 text-xs border border-white/20 px-4 py-2 rounded-full hover:bg-white/5 transition-colors"
            >
              {currentView === 'client' ? <LayoutDashboard size={14} /> : <LogOut size={14} />}
              <span>{currentView === 'client' ? 'Acceso Admin' : 'Cerrar Sesión'}</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)} className="p-2">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden bg-slate-900 border-b border-white/10 p-4 space-y-4"
          >
            {currentView === 'client' && (
              <>
                <a href="#inicio" className="block py-2 text-lg" onClick={() => setIsOpen(false)}>Inicio</a>
                <a href="#servicios" className="block py-2 text-lg" onClick={() => setIsOpen(false)}>Servicios</a>
                <a href="#agenda" className="block py-2 text-lg font-bold text-blue-400" onClick={() => setIsOpen(false)}>Reservar</a>
              </>
            )}
            <button 
              onClick={() => {
                setView(currentView === 'client' ? 'admin' : 'client');
                setIsOpen(false);
              }}
              className="w-full text-left py-2 text-sm text-gray-400 flex items-center space-x-2"
            >
              {currentView === 'client' ? <LayoutDashboard size={16} /> : <LogOut size={16} />}
              <span>{currentView === 'client' ? 'Panel Admin' : 'Vista Cliente'}</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

const ServiceCard = ({ service }: { service: Servicio; key?: string }) => {
  const Icon = service.id === 'lujo' ? Tent : service.id === 'industrial' ? Warehouse : Lightbulb;
  
  return (
    <motion.div 
      whileHover={{ y: -10 }}
      className="bg-white p-8 rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 group transition-all"
    >
      <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-blue-600 transition-colors">
        <Icon className="text-blue-600 group-hover:text-white transition-colors" size={32} />
      </div>
      <h3 className="text-xl font-bold text-slate-900 mb-3">{service.nombre}</h3>
      <p className="text-slate-600 leading-relaxed mb-6">{service.descripcion}</p>
      <div className="flex items-center text-blue-600 font-bold text-sm">
        <span>Desde ${service.precioBase.toLocaleString()}</span>
        <ChevronRight size={16} className="ml-1" />
      </div>
    </motion.div>
  );
};

// --- Main Views ---

const ClientView = ({ onAddRenta }: { onAddRenta: (r: Omit<Renta, 'id' | 'estatus'>) => void }) => {
  const [formData, setFormData] = useState({
    nombre: '',
    fecha: '',
    servicio: 'lujo',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre || !formData.fecha) return;
    
    const selectedService = SERVICIOS.find(s => s.id === formData.servicio);
    onAddRenta({
      cliente: formData.nombre,
      servicio: selectedService?.nombre || 'Servicio General',
      fecha: formData.fecha,
      monto: selectedService?.precioBase || 0,
    });
    
    setFormData({ nombre: '', fecha: '', servicio: 'lujo' });
    alert('¡Solicitud enviada con éxito! Nos pondremos en contacto pronto.');
  };

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section id="inicio" className="relative h-[85vh] flex items-center overflow-hidden bg-slate-950">
        <div className="absolute inset-0 opacity-40">
          <img 
            src="https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&q=80&w=2000" 
            alt="Event background" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center space-x-2 bg-blue-600/20 border border-blue-500/30 px-4 py-1.5 rounded-full mb-6">
              <Star className="text-yellow-400" size={14} fill="currentColor" />
              <span className="text-blue-400 text-xs font-bold uppercase tracking-widest">Líderes en Eventos Premium</span>
            </div>
            <h1 className="text-6xl md:text-7xl font-extrabold text-white mb-6 leading-[1.1] tracking-tight">
              Hacemos realidad <br />
              <span className="text-blue-500">tu evento soñado.</span>
            </h1>
            <p className="text-xl text-slate-300 mb-10 leading-relaxed max-w-lg">
              Carpas elegantes, estructuras seguras y soluciones integrales para momentos que perduran en la memoria.
            </p>
            <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
              <a 
                href="#agenda" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-2xl font-bold flex items-center justify-center transition-all shadow-xl shadow-blue-600/30 group"
              >
                Cotizar Ahora
                <ArrowRight size={20} className="ml-2 group-hover:translate-x-1 transition-transform" />
              </a>
              <a 
                href="#servicios" 
                className="bg-white/10 hover:bg-white/20 text-white border border-white/20 px-8 py-4 rounded-2xl font-bold flex items-center justify-center transition-all backdrop-blur-sm"
              >
                Ver Servicios
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {[
            { label: 'Eventos Realizados', value: '1,200+' },
            { label: 'Años de Experiencia', value: '15+' },
            { label: 'Clientes Satisfechos', value: '98%' },
            { label: 'Ciudades Cubiertas', value: '25' },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <p className="text-3xl font-extrabold text-slate-900 mb-1">{stat.value}</p>
              <p className="text-sm text-slate-500 font-medium uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Services Section */}
      <section id="servicios" className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-sm font-bold text-blue-600 uppercase tracking-[0.2em] mb-4">Experiencia Ortiz</h2>
          <h3 className="text-4xl font-extrabold text-slate-900 mb-6">Soluciones Estructurales de Vanguardia</h3>
          <p className="text-slate-600 text-lg">Ofrecemos una amplia gama de servicios diseñados para adaptarse a cualquier necesidad, desde bodas íntimas hasta grandes naves industriales.</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {SERVICIOS.map(service => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </div>
      </section>

      {/* Booking Section */}
      <section id="agenda" className="py-24 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-600/5 blur-[120px] rounded-full -mr-64 -mt-64" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-extrabold mb-8 leading-tight">¿Listo para elevar <br /> tu próximo evento?</h2>
              <p className="text-slate-400 text-lg mb-12 leading-relaxed">
                Completa el formulario y uno de nuestros asesores expertos se pondrá en contacto contigo en menos de 24 horas para brindarte una cotización personalizada.
              </p>
              
              <div className="space-y-6">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <Phone className="text-blue-500" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 uppercase font-bold tracking-wider">Llámanos</p>
                    <p className="text-lg font-bold">+52 (55) 1234-5678</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center border border-white/10">
                    <Mail className="text-blue-500" size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 uppercase font-bold tracking-wider">Escríbenos</p>
                    <p className="text-lg font-bold">ventas@ortizestructuras.com</p>
                  </div>
                </div>
              </div>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-blue-900/20 text-slate-900"
            >
              <h3 className="text-2xl font-bold mb-8 text-center">Solicitar Cotización</h3>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Nombre Completo</label>
                  <input 
                    type="text" 
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({...formData, nombre: e.target.value})}
                    placeholder="Ej. Juan Pérez" 
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Fecha del Evento</label>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="date" 
                      required
                      value={formData.fecha}
                      onChange={(e) => setFormData({...formData, fecha: e.target.value})}
                      className="w-full bg-slate-50 border border-slate-200 p-4 pl-12 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2 uppercase tracking-wide">Tipo de Servicio</label>
                  <select 
                    value={formData.servicio}
                    onChange={(e) => setFormData({...formData, servicio: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 p-4 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all appearance-none"
                  >
                    {SERVICIOS.map(s => (
                      <option key={s.id} value={s.id}>{s.nombre}</option>
                    ))}
                  </select>
                </div>
                <button 
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-extrabold py-5 rounded-2xl transition-all shadow-lg shadow-blue-600/20 active:scale-[0.98]"
                >
                  VER DISPONIBILIDAD
                </button>
                <p className="text-center text-xs text-slate-400">
                  Al enviar, aceptas nuestras políticas de privacidad y términos de servicio.
                </p>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-white py-12 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-6">
            <Tent className="text-blue-500" size={24} />
            <span className="text-xl font-bold tracking-tighter uppercase">Ortiz <span className="text-blue-500">Estructuras</span></span>
          </div>
          <p className="text-slate-500 text-sm">© 2026 Carpas y Estructuras Ortiz. Todos los derechos reservados.</p>
        </div>
      </footer>
    </div>
  );
};

const AdminView = ({ rentas }: { rentas: Renta[] }) => {
  const stats = useMemo(() => {
    const totalIngresos = rentas.reduce((acc, curr) => acc + curr.monto, 0);
    const rentasActivas = rentas.filter(r => r.estatus === 'Montaje' || r.estatus === 'Confirmado').length;
    const pendientes = rentas.filter(r => r.estatus === 'Pendiente').length;
    const clientes = new Set(rentas.map(r => r.cliente)).size;
    
    return [
      { label: 'Ingresos Totales', value: `$${totalIngresos.toLocaleString()}`, icon: TrendingUp, color: 'text-emerald-500', bg: 'bg-emerald-50', border: 'border-emerald-200' },
      { label: 'Rentas Activas', value: rentasActivas, icon: Package, color: 'text-blue-500', bg: 'bg-blue-50', border: 'border-blue-200' },
      { label: 'Nuevos Pedidos', value: pendientes, icon: Clock, color: 'text-orange-500', bg: 'bg-orange-50', border: 'border-orange-200' },
      { label: 'Clientes Únicos', value: clientes, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50', border: 'border-purple-200' },
    ];
  }, [rentas]);

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="max-w-7xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-10 space-y-4 md:space-y-0">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 mb-2">Panel Operativo</h1>
            <p className="text-slate-500">Gestión de inventario y reservas en tiempo real.</p>
          </div>
          <div className="flex space-x-3">
            <button className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-xl font-bold text-sm hover:bg-slate-50 transition-colors">Exportar Reporte</button>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-xl font-bold text-sm hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/20">+ Nueva Renta</button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          {stats.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`bg-white p-6 rounded-3xl shadow-sm border ${stat.border} flex items-center space-x-4`}
            >
              <div className={`w-14 h-14 ${stat.bg} rounded-2xl flex items-center justify-center`}>
                <stat.icon className={stat.color} size={28} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">{stat.label}</p>
                <p className="text-2xl font-black text-slate-900">{stat.value}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Table Section */}
        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          <div className="p-8 border-b border-slate-100 flex items-center justify-between">
            <h2 className="text-xl font-bold text-slate-900">Listado de Rentas Actuales</h2>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse" />
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Actualizado hace 1 min</span>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-slate-50/50 text-slate-400 text-xs font-bold uppercase tracking-[0.15em]">
                  <th className="p-6">Cliente</th>
                  <th className="p-6">Servicio / Estructura</th>
                  <th className="p-6">Fecha Entrega</th>
                  <th className="p-6">Monto</th>
                  <th className="p-6">Estatus</th>
                  <th className="p-6">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {rentas.map((renta) => (
                  <tr key={renta.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-6">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center font-bold text-slate-500">
                          {renta.cliente.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-900">{renta.cliente}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className="text-slate-600 font-medium">{renta.servicio}</span>
                    </td>
                    <td className="p-6">
                      <div className="flex items-center text-slate-500">
                        <Calendar size={14} className="mr-2" />
                        <span>{new Date(renta.fecha).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                      </div>
                    </td>
                    <td className="p-6">
                      <span className="font-bold text-slate-900">${renta.monto.toLocaleString()}</span>
                    </td>
                    <td className="p-6">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold ${
                        renta.estatus === 'Montaje' ? 'bg-blue-50 text-blue-600' :
                        renta.estatus === 'Confirmado' ? 'bg-emerald-50 text-emerald-600' :
                        renta.estatus === 'Pendiente' ? 'bg-orange-50 text-orange-600' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {renta.estatus === 'Montaje' && <Clock size={12} className="mr-1.5" />}
                        {renta.estatus === 'Confirmado' && <CheckCircle2 size={12} className="mr-1.5" />}
                        {renta.estatus}
                      </span>
                    </td>
                    <td className="p-6">
                      <button className="text-slate-400 hover:text-blue-600 transition-colors">
                        <ChevronRight size={20} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          <div className="p-6 bg-slate-50/50 border-t border-slate-100 text-center">
            <button className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">Ver historial completo</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [view, setView] = useState<'client' | 'admin'>('client');
  const [rentas, setRentas] = useState<Renta[]>(INITIAL_RENTAS);

  const handleAddRenta = (newRenta: Omit<Renta, 'id' | 'estatus'>) => {
    const renta: Renta = {
      ...newRenta,
      id: Math.random().toString(36).substr(2, 9),
      estatus: 'Pendiente',
    };
    setRentas([renta, ...rentas]);
  };

  return (
    <div className="font-sans text-slate-900">
      <Navbar 
        isAdmin={false} 
        setView={setView} 
        currentView={view} 
      />
      
      <main>
        <AnimatePresence mode="wait">
          {view === 'client' ? (
            <motion.div
              key="client"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <ClientView onAddRenta={handleAddRenta} />
            </motion.div>
          ) : (
            <motion.div
              key="admin"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <AdminView rentas={rentas} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
