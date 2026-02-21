import React, { useState, useEffect, useRef } from 'react';
import { 
  Building2, 
  ClipboardCheck, 
  FileText, 
  LayoutDashboard, 
  Plus, 
  Search, 
  HelpCircle, 
  ChevronRight, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  ArrowLeft,
  Send,
  Loader2,
  Menu,
  X,
  User,
  Bell,
  FileUp
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { cn } from './lib/utils';

// --- Types ---
type StepStatus = 'Completed' | 'Pending' | 'Not Started' | 'In Progress';

interface Application {
  id: string;
  businessName: string;
  type: string;
  status: string;
  steps: {
    dti: StepStatus;
    barangay: StepStatus;
    mayors: StepStatus;
    bir: StepStatus;
  };
  createdAt: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

// --- Components ---

const StatusBadge = ({ status }: { status: string }) => {
  const colors = {
    'Completed': 'bg-emerald-100 text-emerald-700 border-emerald-200',
    'Pending': 'bg-amber-100 text-amber-700 border-amber-200',
    'In Progress': 'bg-blue-100 text-blue-700 border-blue-200',
    'Not Started': 'bg-slate-100 text-slate-500 border-slate-200',
  };
  
  const colorClass = colors[status as keyof typeof colors] || colors['Not Started'];
  
  return (
    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-semibold border uppercase tracking-wider", colorClass)}>
      {status}
    </span>
  );
};

export default function App() {
  const [view, setView] = useState<'dashboard' | 'apply' | 'details'>('dashboard');
  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedApp, setSelectedApp] = useState<Application | null>(null);
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: "Hello! I'm your Pilipinas Business Assistant. How can I help you with your permit registration today?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchApplications = async () => {
    try {
      const res = await fetch('/api/applications');
      const data = await res.json();
      setApplications(data);
    } catch (err) {
      console.error("Failed to fetch applications", err);
    }
  };

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    
    const userMsg = { role: 'user' as const, text: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: [...messages, userMsg].map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        config: {
          systemInstruction: `You are an expert assistant for the Philippines Business Permit Portal. 
          Help users understand the requirements for:
          1. DTI Registration (Sole Proprietorship) or SEC (Corporation/Partnership)
          2. Barangay Business Clearance
          3. Mayor's Permit (Business Permit)
          4. BIR Registration (TIN, Receipts, Books of Accounts)
          5. SSS, PhilHealth, Pag-IBIG
          
          Provide clear, step-by-step guidance. Use Philippine context (e.g., mention LGU, RDO, etc.). 
          Keep responses helpful and professional.`
        }
      });

      setMessages(prev => [...prev, { role: 'model', text: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting right now." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const startNewApplication = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const businessName = formData.get('businessName') as string;
    const type = formData.get('type') as string;

    try {
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessName, type })
      });
      if (res.ok) {
        fetchApplications();
        setView('dashboard');
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-8 h-8 bg-ph-blue rounded-lg flex items-center justify-center text-white font-bold">P</div>
            <h1 className="font-bold text-slate-800 tracking-tight">Business Portal</h1>
          </div>
          <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">Republic of the Philippines</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <button 
            onClick={() => setView('dashboard')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              view === 'dashboard' ? "bg-ph-blue/5 text-ph-blue" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <LayoutDashboard size={18} />
            Dashboard
          </button>
          <button 
            onClick={() => setView('apply')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
              view === 'apply' ? "bg-ph-blue/5 text-ph-blue" : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <Plus size={18} />
            New Application
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900">
            <FileText size={18} />
            My Documents
          </button>
          <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-900">
            <ClipboardCheck size={18} />
            Compliance
          </button>
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="bg-slate-50 rounded-xl p-3">
            <div className="flex items-center gap-2 mb-2">
              <HelpCircle size={14} className="text-ph-blue" />
              <span className="text-xs font-semibold text-slate-700">Need Help?</span>
            </div>
            <p className="text-[10px] text-slate-500 mb-3">Ask our AI assistant about requirements and procedures.</p>
            <button 
              onClick={() => setIsAiOpen(true)}
              className="w-full py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-bold text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Open Assistant
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
          <div className="flex items-center gap-4">
            <button className="md:hidden p-2 text-slate-500"><Menu size={20} /></button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input 
                type="text" 
                placeholder="Search permits, businesses..." 
                className="pl-10 pr-4 py-2 bg-slate-50 border-none rounded-full text-sm w-64 focus:ring-2 focus:ring-ph-blue/20 transition-all"
              />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button className="p-2 text-slate-500 hover:bg-slate-50 rounded-full relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-ph-red rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-px bg-slate-200"></div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-slate-800">Juan Dela Cruz</p>
                <p className="text-[10px] text-slate-500">Business Owner</p>
              </div>
              <div className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center text-slate-500">
                <User size={18} />
              </div>
            </div>
          </div>
        </header>

        {/* View Container */}
        <div className="flex-1 overflow-y-auto p-6">
          <AnimatePresence mode="wait">
            {view === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-5xl mx-auto space-y-8"
              >
                <div className="flex items-end justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Business Dashboard</h2>
                    <p className="text-slate-500 text-sm">Manage your active registrations and compliance status.</p>
                  </div>
                  <button 
                    onClick={() => setView('apply')}
                    className="bg-ph-blue text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-ph-blue/90 transition-colors flex items-center gap-2 shadow-sm"
                  >
                    <Plus size={18} />
                    Register New Business
                  </button>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-blue-50 text-ph-blue rounded-lg">
                        <Building2 size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Active</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900">{applications.length}</p>
                    <p className="text-xs text-slate-500">Total Registered Businesses</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                        <Clock size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pending</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900">
                      {applications.filter(a => a.status === 'In Progress').length}
                    </p>
                    <p className="text-xs text-slate-500">Applications in Progress</p>
                  </div>
                  <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                        <AlertCircle size={20} />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Upcoming</span>
                    </div>
                    <p className="text-2xl font-bold text-slate-900">2</p>
                    <p className="text-xs text-slate-500">Permits for Renewal</p>
                  </div>
                </div>

                {/* Applications Table */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-slate-800">My Applications</h3>
                    <button className="text-xs font-semibold text-ph-blue hover:underline">View All</button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          <th className="px-6 py-3">Business Name</th>
                          <th className="px-6 py-3">Type</th>
                          <th className="px-6 py-3">Overall Status</th>
                          <th className="px-6 py-3">Progress</th>
                          <th className="px-6 py-3"></th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {applications.map((app) => (
                          <tr key={app.id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer" onClick={() => { setSelectedApp(app); setView('details'); }}>
                            <td className="px-6 py-4">
                              <p className="text-sm font-bold text-slate-800">{app.businessName}</p>
                              <p className="text-[10px] text-slate-400 font-mono">{app.id}</p>
                            </td>
                            <td className="px-6 py-4">
                              <span className="text-xs text-slate-600">{app.type}</span>
                            </td>
                            <td className="px-6 py-4">
                              <StatusBadge status={app.status} />
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                  <div 
                                    className="h-full bg-ph-blue rounded-full" 
                                    style={{ width: `${Object.values(app.steps).filter(s => s === 'Completed').length * 25}%` }}
                                  ></div>
                                </div>
                                <span className="text-[10px] font-bold text-slate-500">
                                  {Object.values(app.steps).filter(s => s === 'Completed').length}/4
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <ChevronRight size={16} className="text-slate-300 group-hover:text-ph-blue transition-colors" />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'apply' && (
              <motion.div 
                key="apply"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-2xl mx-auto"
              >
                <button 
                  onClick={() => setView('dashboard')}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors"
                >
                  <ArrowLeft size={16} />
                  <span className="text-sm font-medium">Back to Dashboard</span>
                </button>

                <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-md">
                  <div className="mb-8">
                    <h2 className="text-2xl font-bold text-slate-900 tracking-tight">New Business Registration</h2>
                    <p className="text-slate-500 text-sm">Start your journey to becoming a legitimate business owner in the Philippines.</p>
                  </div>

                  <form onSubmit={startNewApplication} className="space-y-6">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Proposed Business Name</label>
                      <input 
                        name="businessName"
                        required
                        type="text" 
                        placeholder="e.g., Juan's Sari-Sari Store"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-ph-blue/20 focus:border-ph-blue outline-none transition-all"
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Business Type</label>
                      <select 
                        name="type"
                        className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-ph-blue/20 focus:border-ph-blue outline-none transition-all"
                      >
                        <option>Sole Proprietorship</option>
                        <option>Partnership</option>
                        <option>Corporation</option>
                        <option>One Person Corporation (OPC)</option>
                        <option>Cooperative</option>
                      </select>
                    </div>

                    <div className="p-4 bg-ph-blue/5 rounded-2xl border border-ph-blue/10">
                      <div className="flex gap-3">
                        <AlertCircle className="text-ph-blue shrink-0" size={20} />
                        <div>
                          <p className="text-xs font-bold text-ph-blue mb-1">Important Note</p>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            For Sole Proprietorships, you will first be directed to the DTI Business Name Registration System. 
                            Corporations and Partnerships must register with the SEC.
                          </p>
                        </div>
                      </div>
                    </div>

                    <button 
                      type="submit"
                      className="w-full py-4 bg-ph-blue text-white rounded-xl font-bold hover:bg-ph-blue/90 transition-all shadow-lg shadow-ph-blue/20"
                    >
                      Initialize Application
                    </button>
                  </form>
                </div>
              </motion.div>
            )}

            {view === 'details' && selectedApp && (
              <motion.div 
                key="details"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="max-w-5xl mx-auto space-y-6"
              >
                <button 
                  onClick={() => setView('dashboard')}
                  className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <ArrowLeft size={16} />
                  <span className="text-sm font-medium">Back to Dashboard</span>
                </button>

                <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-ph-blue/10 text-ph-blue rounded-2xl flex items-center justify-center">
                      <Building2 size={24} />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-slate-900">{selectedApp.businessName}</h2>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs text-slate-500">{selectedApp.type}</span>
                        <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                        <span className="text-[10px] font-mono text-slate-400">{selectedApp.id}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={selectedApp.status} />
                    <button className="px-4 py-2 border border-slate-200 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-50 transition-colors">
                      Edit Info
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Steps Progress */}
                  <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider px-2">Registration Roadmap</h3>
                    
                    {[
                      { id: 'dti', label: 'DTI / SEC Registration', desc: 'Legal personality and business name registration.', status: selectedApp.steps.dti },
                      { id: 'barangay', label: 'Barangay Business Clearance', desc: 'Local community clearance for business operations.', status: selectedApp.steps.barangay },
                      { id: 'mayors', label: 'Mayor\'s / Business Permit', desc: 'Primary permit from the City/Municipal Hall.', status: selectedApp.steps.mayors },
                      { id: 'bir', label: 'BIR Registration (Form 2303)', desc: 'Tax identification and authority to print receipts.', status: selectedApp.steps.bir },
                    ].map((step, idx) => (
                      <div key={step.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-4 hover:border-ph-blue/30 transition-colors">
                        <div className={cn(
                          "w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-xs",
                          step.status === 'Completed' ? "bg-emerald-100 text-emerald-600" : 
                          step.status === 'Pending' ? "bg-amber-100 text-amber-600" : "bg-slate-100 text-slate-400"
                        )}>
                          {step.status === 'Completed' ? <CheckCircle2 size={16} /> : idx + 1}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-sm font-bold text-slate-800">{step.label}</h4>
                            <StatusBadge status={step.status} />
                          </div>
                          <p className="text-xs text-slate-500 mb-4">{step.desc}</p>
                          
                          {step.status !== 'Completed' && (
                            <button className="text-xs font-bold text-ph-blue hover:underline flex items-center gap-1">
                              {step.status === 'Pending' ? 'View Requirements' : 'Start Application'}
                              <ChevronRight size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sidebar Info */}
                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                      <h3 className="text-sm font-bold text-slate-800 mb-4">Required Documents</h3>
                      <div className="space-y-3">
                        {[
                          { name: 'Valid ID (Primary)', status: 'Uploaded' },
                          { name: 'Proof of Address', status: 'Missing' },
                          { name: 'Lease Contract', status: 'Uploaded' },
                          { name: 'Sketch of Location', status: 'Missing' },
                        ].map((doc, i) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-2">
                              <FileText size={14} className="text-slate-400" />
                              <span className="text-xs text-slate-600">{doc.name}</span>
                            </div>
                            {doc.status === 'Uploaded' ? (
                              <CheckCircle2 size={14} className="text-emerald-500" />
                            ) : (
                              <button className="text-[10px] font-bold text-ph-blue hover:underline">Upload</button>
                            )}
                          </div>
                        ))}
                      </div>
                      <button className="w-full mt-6 py-2 border-2 border-dashed border-slate-200 rounded-xl text-xs font-bold text-slate-400 hover:border-ph-blue hover:text-ph-blue transition-all flex items-center justify-center gap-2">
                        <FileUp size={16} />
                        Add More Documents
                      </button>
                    </div>

                    <div className="bg-ph-blue p-6 rounded-3xl text-white shadow-lg shadow-ph-blue/20">
                      <h3 className="text-sm font-bold mb-2">Compliance Alert</h3>
                      <p className="text-xs text-white/80 leading-relaxed mb-4">
                        Your Mayor's Permit application requires a Fire Safety Inspection Certificate (FSIC).
                      </p>
                      <button className="w-full py-2 bg-white/10 hover:bg-white/20 rounded-lg text-xs font-bold transition-colors">
                        Schedule Inspection
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* AI Assistant Sidebar (Overlay) */}
      <AnimatePresence>
        {isAiOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsAiOpen(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-ph-blue text-white">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                    <HelpCircle size={18} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">Pilipinas Assistant</h3>
                    <p className="text-[10px] text-white/70">Powered by Gemini AI</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsAiOpen(false)}
                  className="p-2 hover:bg-white/10 rounded-full transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg, i) => (
                  <div key={i} className={cn(
                    "flex flex-col max-w-[85%]",
                    msg.role === 'user' ? "ml-auto items-end" : "items-start"
                  )}>
                    <div className={cn(
                      "p-3 rounded-2xl text-sm",
                      msg.role === 'user' 
                        ? "bg-ph-blue text-white rounded-tr-none" 
                        : "bg-slate-100 text-slate-800 rounded-tl-none"
                    )}>
                      <div className="markdown-body">
                        <Markdown>{msg.text}</Markdown>
                      </div>
                    </div>
                    <span className="text-[9px] text-slate-400 mt-1 uppercase font-bold tracking-tighter">
                      {msg.role === 'user' ? 'You' : 'Assistant'}
                    </span>
                  </div>
                ))}
                {isTyping && (
                  <div className="flex items-center gap-2 text-slate-400">
                    <Loader2 size={14} className="animate-spin" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">Assistant is thinking...</span>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <div className="p-4 border-t border-slate-100">
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask about BIR, DTI, or Mayor's Permit..."
                    className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-ph-blue/20 outline-none"
                  />
                  <button 
                    onClick={handleSendMessage}
                    disabled={!input.trim() || isTyping}
                    className="p-2 bg-ph-blue text-white rounded-xl hover:bg-ph-blue/90 disabled:opacity-50 transition-colors"
                  >
                    <Send size={18} />
                  </button>
                </div>
                <p className="text-[9px] text-slate-400 mt-3 text-center">
                  AI responses are for guidance only. Always verify with official LGU/National agency websites.
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
