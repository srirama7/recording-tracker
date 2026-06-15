import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, doc, deleteDoc } from 'firebase/firestore';
import { jsPDF } from 'jspdf';
import { 
  MessageCircle, 
  Clock, 
  User, 
  Plus, 
  History,
  Download,
  Calendar,
  Loader2,
  Activity,
  Sparkles,
  AlertTriangle,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Recording } from './types';
import './index.css';

function App() {
  const [recordings, setRecordings] = useState<Recording[]>([]);
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
    startTime: '',
    endTime: '',
    subject: '',
    activityType: 'Lab Activity',
    problem: '',
    recorderName: '',
    outcome: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [firebaseError, setFirebaseError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'recordings'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, 
      (querySnapshot) => {
        const docs: Recording[] = [];
        querySnapshot.forEach((doc) => {
          docs.push({ id: doc.id, ...doc.data() } as Recording);
        });
        setRecordings(docs);
        setFirebaseError(null);
      },
      (error) => {
        console.error('Firestore subscription error:', error);
        setFirebaseError(error.message);
      }
    );
    return () => unsubscribe();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.problem || !formData.recorderName || !formData.subject || !formData.startTime || !formData.endTime) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'recordings'), {
        ...formData,
        timestamp: serverTimestamp()
      });
      setFormData({
        date: new Date().toISOString().split('T')[0],
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }),
        startTime: '',
        endTime: '',
        subject: '',
        activityType: 'Lab Activity',
        problem: '',
        recorderName: '',
        outcome: ''
      });
    } catch (error: any) {
      console.error('Error adding document: ', error);
      alert('Firebase Error: ' + error.message + '\n\nPlease ensure you have created a Firestore Database in your Firebase Console and set the Security Rules to allow writes (Test Mode).');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string | undefined) => {
    if (!id) return;
    if (!window.confirm('Are you sure you want to permanently delete this record?')) return;
    try {
      await deleteDoc(doc(db, 'recordings', id));
    } catch (error: any) {
      console.error('Error deleting document: ', error);
      alert('Error deleting record: ' + error.message);
    }
  };

  const getActivityTypeStyle = (type: string) => {
    switch (type) {
      case 'Lab Activity':
        return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      case 'IFB':
        return 'text-violet-400 bg-violet-400/10 border-violet-400/20';
      case '2 Layer':
        return 'text-fuchsia-400 bg-fuchsia-400/10 border-fuchsia-400/20';
      case '3 Layer':
        return 'text-pink-400 bg-pink-400/10 border-pink-400/20';
      case 'Live Class':
        return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      default:
        return 'text-slate-400 bg-slate-400/10 border-slate-400/20';
    }
  };

  const generatePDF = (recording: Recording) => {
    const doc = new jsPDF();
    doc.setFontSize(24);
    doc.setTextColor(15, 23, 42);
    doc.text('Activity Record Report', 105, 30, { align: 'center' });
    
    doc.setDrawColor(203, 213, 225);
    doc.setLineWidth(0.1);
    doc.line(20, 40, 190, 40);
    
    doc.setFontSize(11);
    let y = 55;

    const addField = (label: string, value: string) => {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(100, 116, 139);
      doc.text(`${label}:`, 25, y);
      
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      const splitValue = doc.splitTextToSize(value || 'N/A', 130);
      doc.text(splitValue, 60, y);
      y += (splitValue.length * 7) + 6;
    };

    addField('Date', recording.date);
    addField('Time Window', recording.startTime && recording.endTime ? `${recording.startTime} - ${recording.endTime}` : recording.time);
    addField('Activity Type', recording.activityType || 'Activity');
    addField('Subject', recording.subject || 'N/A');
    addField('Recorded By', recording.recorderName);
    addField('Description', recording.problem);
    addField('Result/Outcome', recording.outcome);

    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text(`Official Document - Generated on ${new Date().toLocaleDateString()}`, 105, 285, { align: 'center' });
    doc.save(`Record-${recording.date}-${recording.recorderName}.pdf`);
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-200 font-sans selection:bg-cyan-500/30 overflow-x-hidden flex flex-col items-center">
      {/* Dynamic Ambient Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-violet-600/20 blur-[150px] rounded-full mix-blend-screen animate-pulse" style={{ animationDuration: '8s' }} />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-cyan-600/20 blur-[150px] rounded-full mix-blend-screen animate-pulse" style={{ animationDuration: '10s' }} />
        <div className="absolute top-[40%] left-[60%] w-[30%] h-[30%] bg-fuchsia-600/10 blur-[120px] rounded-full mix-blend-screen" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
      </div>

      {/* Modern Navigation */}
      <nav className="w-full border-b border-white/5 bg-black/20 backdrop-blur-2xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-violet-600 rounded-xl flex items-center justify-center text-white shadow-[0_0_20px_rgba(34,211,238,0.3)] group-hover:shadow-[0_0_30px_rgba(34,211,238,0.5)] transition-all duration-500">
              <Activity size={22} className="group-hover:scale-110 transition-transform duration-500" />
            </div>
            <span className="font-bold text-2xl tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Nexus<span className="text-cyan-400">Log</span>
            </span>
          </div>
          <button 
            onClick={() => window.open('https://wa.me/917760200927', '_blank')}
            className="flex items-center gap-2 text-sm font-semibold bg-white/5 text-slate-300 px-5 py-2.5 rounded-full hover:bg-white/10 hover:text-white transition-all border border-white/10 hover:border-white/20 shadow-lg"
          >
            <MessageCircle size={16} className="text-emerald-400" />
            Live Support
          </button>
        </div>
      </nav>

      {/* Content Container */}
      <div className="w-full max-w-7xl mx-auto px-6 py-16 flex flex-col gap-16">
        
        {/* Welcome Section */}
        <div className="flex flex-col items-center text-center gap-6 max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-cyan-400 text-xs font-bold uppercase tracking-widest backdrop-blur-md"
          >
            <Sparkles size={14} /> System Online
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl md:text-6xl font-extrabold tracking-tight text-white"
          >
            Activity Tracking <br/>
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-violet-400 to-fuchsia-400">
              Reimagined.
            </span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-slate-400 font-medium max-w-xl"
          >
            Capture, analyze, and report your operational activities with our state-of-the-art intelligent logging engine.
          </motion.p>
        </div>

        {/* Firebase Error Warning Banner */}
        {firebaseError && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-4xl mx-auto p-5 rounded-2xl bg-red-950/30 border border-red-500/20 backdrop-blur-xl flex flex-col md:flex-row items-start gap-4 shadow-[0_0_30px_rgba(239,68,68,0.1)]"
          >
            <div className="p-3 bg-red-500/10 rounded-xl border border-red-500/20 text-red-400 shrink-0">
              <AlertTriangle size={24} />
            </div>
            <div className="flex-1 text-left">
              <h3 className="text-red-200 font-bold text-lg mb-1">Firebase Connection Alert</h3>
              <p className="text-red-300/80 text-sm mb-3">
                {firebaseError}
              </p>
              <div className="text-xs text-slate-400 leading-relaxed bg-black/35 p-4 rounded-xl border border-white/5 space-y-2">
                <p className="font-semibold text-slate-300">How to resolve this issue:</p>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline">Firebase Console</a> and open your project.</li>
                  <li>Click on <span className="font-semibold text-slate-200">Build &gt; Firestore Database</span>.</li>
                  <li>Select the <span className="font-semibold text-slate-200">Rules</span> tab.</li>
                  <li>Update the rules to allow public read/writes during testing:
                    <pre className="mt-2 p-3 bg-black/60 rounded text-[11px] font-mono text-cyan-300 overflow-x-auto">
{`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}`}
                    </pre>
                  </li>
                  <li>Click <span className="font-semibold text-slate-200">Publish</span> and wait 1-2 minutes for propagation, then refresh this page.</li>
                </ol>
              </div>
            </div>
          </motion.div>
        )}

        {/* Main Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-12">
          
          {/* Left: Form Section */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <motion.div 
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3, duration: 0.5 }}
              className="relative group"
            >
              {/* Animated Glowing Border */}
              <div className="absolute -inset-[1px] bg-gradient-to-b from-cyan-500/30 to-violet-500/30 rounded-3xl blur-[2px] opacity-70 group-hover:opacity-100 transition duration-500"></div>
              
              <div className="relative bg-[#0a0f1c]/90 backdrop-blur-2xl rounded-3xl p-8 border border-white/10 shadow-2xl">
                <div className="flex items-center gap-3 mb-8">
                  <div className="p-2 bg-cyan-500/10 rounded-lg border border-cyan-500/20">
                    <Plus size={20} className="text-cyan-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-white">New Record</h2>
                    <p className="text-xs text-slate-400 mt-0.5">Initialize a new tracking entry</p>
                  </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Date & Activity Type Dropdown */}
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Date</label>
                      <input 
                        type="date" name="date" value={formData.date} onChange={handleInputChange} required 
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Activity Type</label>
                      <div className="relative">
                        <select 
                          name="activityType" value={formData.activityType} onChange={handleInputChange} required 
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200 appearance-none cursor-pointer"
                        >
                          <option value="Lab Activity" className="bg-[#0f172a]">Lab Activity</option>
                          <option value="IFB" className="bg-[#0f172a]">IFB</option>
                          <option value="2 Layer" className="bg-[#0f172a]">2 Layer</option>
                          <option value="3 Layer" className="bg-[#0f172a]">3 Layer</option>
                          <option value="Live Class" className="bg-[#0f172a]">Live Class</option>
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Starting Time & Ending Time */}
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Start Time</label>
                      <input 
                        type="time" name="startTime" value={formData.startTime} onChange={handleInputChange} required 
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">End Time</label>
                      <input 
                        type="time" name="endTime" value={formData.endTime} onChange={handleInputChange} required 
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200"
                      />
                    </div>
                  </div>

                  {/* Subject & Operator Name */}
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Subject</label>
                      <input 
                        type="text" name="subject" placeholder="e.g. Physics 101" value={formData.subject} onChange={handleInputChange} required 
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200 placeholder:text-slate-600"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Operator Name</label>
                      <div className="relative">
                        <User size={16} className="absolute left-4 top-3.5 text-slate-500" />
                        <input 
                          type="text" name="recorderName" placeholder="Enter identification" value={formData.recorderName} onChange={handleInputChange} required 
                          className="w-full bg-black/40 border border-white/10 rounded-xl pl-11 pr-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200 placeholder:text-slate-600"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Incident / Activity Log</label>
                    <textarea 
                      name="problem" placeholder="Detail the activity parameters..." value={formData.problem} onChange={handleInputChange} required 
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200 placeholder:text-slate-600 min-h-[120px] resize-none"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Resolution / Status</label>
                    <textarea 
                      name="outcome" placeholder="Current operational state..." value={formData.outcome} onChange={handleInputChange} required 
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all text-sm text-slate-200 placeholder:text-slate-600 min-h-[100px] resize-none"
                    />
                  </div>

                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="relative w-full group overflow-hidden rounded-xl font-bold py-4 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-violet-600 opacity-90 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay"></div>
                    <span className="relative text-white flex items-center gap-2">
                      {isSubmitting ? <Loader2 className="animate-spin" /> : <><Activity size={18} /> Commit Record</>}
                    </span>
                  </button>
                </form>
              </div>
            </motion.div>
          </div>

          {/* Right: History Section */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="flex items-center justify-between bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 px-6"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-violet-500/10 rounded-lg border border-violet-500/20">
                  <History size={18} className="text-violet-400" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white tracking-tight">System Logs</h2>
                  <p className="text-[10px] text-slate-400 uppercase tracking-widest">Chronological History</p>
                </div>
              </div>
              <div className="flex items-center gap-2 bg-black/40 px-3 py-1.5 rounded-lg border border-white/5">
                <span className="text-cyan-400 font-mono text-sm font-bold">{recordings.length}</span>
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Entries</span>
              </div>
            </motion.div>

            <div className="flex flex-col gap-4">
              <AnimatePresence mode="popLayout">
                {recordings.length === 0 ? (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border border-dashed border-white/10 rounded-3xl py-24 flex flex-col items-center justify-center text-slate-500 bg-white/[0.02]"
                  >
                    <Activity size={48} className="mb-4 opacity-20" />
                    <p className="font-medium text-sm">Awaiting initial telemetry data.</p>
                  </motion.div>
                ) : (
                  recordings.map((rec, index) => (
                    <motion.div 
                      key={rec.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      className="group relative bg-white/[0.03] backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/[0.05] hover:border-cyan-500/30 transition-all duration-300"
                    >
                      <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 to-violet-500/5 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none"></div>
                      
                      <div className="mb-4">
                        <span className={`inline-block text-[10px] font-bold px-2.5 py-1 rounded-md border ${getActivityTypeStyle(rec.activityType || 'Lab Activity')} mb-2`}>
                          {rec.activityType || 'Lab Activity'}
                        </span>
                        <h3 className="text-xl font-bold text-white tracking-tight">{rec.subject || 'Untitled Subject'}</h3>
                      </div>

                      <div className="relative flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
                        <div className="flex flex-wrap items-center gap-3">
                          <div className="bg-black/40 border border-white/5 text-slate-300 px-3 py-1.5 rounded-lg text-[11px] font-mono font-medium flex items-center gap-2">
                            <Calendar size={12} className="text-cyan-400" /> {rec.date}
                          </div>
                          <div className="bg-black/40 border border-white/5 text-slate-300 px-3 py-1.5 rounded-lg text-[11px] font-mono font-medium flex items-center gap-2">
                            <Clock size={12} className="text-violet-400" /> {rec.startTime && rec.endTime ? `${rec.startTime} - ${rec.endTime}` : rec.time}
                          </div>
                        </div>
                        <div className="text-xs font-bold text-slate-300 flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-full border border-white/5">
                          <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                          {rec.recorderName}
                        </div>
                      </div>

                      <div className="relative space-y-4 ml-1">
                        <div className="border-l-2 border-cyan-500/20 pl-4 py-1">
                          <h4 className="text-[10px] text-cyan-400 font-bold uppercase tracking-widest mb-1.5">Log Entry</h4>
                          <p className="text-sm font-medium text-slate-200 leading-relaxed">{rec.problem}</p>
                        </div>
                        <div className="border-l-2 border-violet-500/20 pl-4 py-1">
                          <h4 className="text-[10px] text-violet-400 font-bold uppercase tracking-widest mb-1.5">Status</h4>
                          <p className="text-xs text-slate-400 font-medium leading-relaxed">{rec.outcome}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center mt-5 pt-4 border-t border-white/5">
                        <button 
                          onClick={() => generatePDF(rec)}
                          className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-400 hover:text-cyan-300 uppercase tracking-wider group/btn"
                        >
                          <Download size={14} className="group-hover/btn:-translate-y-0.5 transition-transform" /> 
                          Export PDF
                        </button>

                        <button 
                          onClick={() => handleDelete(rec.id)}
                          className="flex items-center gap-1.5 text-[11px] font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 px-3 py-1.5 rounded-lg border border-transparent hover:border-red-500/10 uppercase tracking-wider transition-all"
                        >
                          <Trash2 size={13} /> 
                          Delete
                        </button>
                      </div>
                    </motion.div>
                  ))
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
