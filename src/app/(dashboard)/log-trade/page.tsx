'use client';
import React, { useState, useEffect, useRef } from 'react';
import { 
  Calendar, Clock, Hash, Save, ChevronRight, ChevronLeft,
  TrendingUp, TrendingDown, CheckCircle2, Upload, FileText,
  Brain, AlertCircle, ScanLine, X, Check, ChevronDown, Trash2
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Trade } from '../../lib/types'; // Adjust import path as needed

interface LogTradeProps {
  isDarkMode: boolean;
  onSave: (trade: Trade | Trade[]) => void;
}

// --- Reusable UI Components ---

const Label = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => (
  <label className={`block text-[11px] font-bold uppercase tracking-widest mb-2 opacity-60 ${className}`}>
    {children}
  </label>
);

const InputWrapper = ({ children, className = "" }: { children?: React.ReactNode, className?: string }) => (
  <div className={`relative group transition-all duration-200 ${className}`}>
    {children}
  </div>
);

const StyledInput = ({ icon: Icon, isDarkMode, className = "", ...props }: any) => (
  <div className="relative">
    {Icon && (
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors z-10">
        <Icon size={16} strokeWidth={2} />
      </div>
    )}
    <input
      {...props}
      className={`
        w-full ${Icon ? 'pl-11' : 'pl-4'} pr-4 py-3.5 rounded-lg border outline-none font-medium transition-all text-sm
        bg-card border-border text-foreground placeholder-muted-foreground focus:bg-card focus:border-primary/50 focus:shadow-[0_0_0_4px_rgba(var(--primary),0.1)]
        ${className}
      `}
    />
  </div>
);

// Professional Custom Dropdown
interface CustomSelectProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  icon?: React.ElementType;
  placeholder?: string;
  isDarkMode: boolean;
  className?: string;
}

const CustomSelect: React.FC<CustomSelectProps> = ({ label, value, onChange, options, icon: Icon, placeholder = "Select...", isDarkMode, className = "" }) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(o => o.value === value);
  const displayLabel = selectedOption ? selectedOption.label : value || placeholder;

  return (
    <div className={`relative group ${className}`} ref={containerRef}>
      {label && <Label>{label}</Label>}
      
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full text-left ${Icon ? 'pl-11' : 'pl-4'} pr-10 py-3.5 rounded-lg border outline-none font-medium transition-all text-sm flex items-center justify-between relative
          ${isOpen ? 'ring-2 ring-primary/20 border-primary' : ''}
          bg-card border-border text-foreground hover:bg-muted shadow-sm
        `}
      >
        {Icon && (
           <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none">
              <Icon size={16} strokeWidth={2} />
           </div>
        )}
        <span className={!value ? "opacity-50" : ""}>{displayLabel}</span>
        <div className="absolute right-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none text-muted-foreground">
          <ChevronDown size={16} className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : 'rotate-0'}`} />
        </div>
      </button>

      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 rounded-xl border shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-100 origin-top
          bg-card border-border
        ">
          <div className="max-h-60 overflow-y-auto custom-scrollbar p-1.5 space-y-0.5">
            {options.map((option) => {
              const isSelected = option.value === value;
              return (
                <button
                  key={option.value}
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all flex items-center gap-3
                    ${isSelected 
                      ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' 
                      : 'text-foreground hover:bg-muted'
                    }
                  `}
                >
                  <div className={`w-4 flex items-center justify-center shrink-0 ${isSelected ? 'text-primary-foreground' : 'opacity-0'}`}>
                      <Check size={14} />
                  </div>
                  <span>{option.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const StyledTextArea = ({ isDarkMode, className = "", ...props }: any) => (
    <textarea 
        {...props}
        className={`w-full bg-transparent p-4 min-h-[120px] rounded-lg border outline-none resize-none text-sm leading-relaxed transition-all focus:ring-4 focus:ring-primary/5
            bg-card border-border text-foreground placeholder-muted-foreground focus:border-primary/50 shadow-sm
            ${className}
        `}
    />
);

const StepIndicator = ({ current, total, isDarkMode }: { current: number, total: number, isDarkMode: boolean }) => (
  <div className="flex items-center gap-3 mb-10">
    {Array.from({ length: total }).map((_, i) => {
        const isActive = i + 1 === current;
        const isCompleted = i + 1 < current;
        return (
            <div key={i} className="flex items-center flex-1 last:flex-none">
                <div 
                    className={`
                        w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all duration-300
                        ${isActive 
                            ? 'border-primary bg-primary text-primary-foreground shadow-lg shadow-primary/25 scale-110' 
                            : isCompleted
                                ? 'border-primary/30 bg-primary/10 text-primary'
                                : 'border-border bg-card text-muted-foreground'
                        }
                    `}
                >
                    {isCompleted ? <CheckCircle2 size={14} /> : i + 1}
                </div>
                {i < total - 1 && (
                    <div className={`flex-1 h-0.5 mx-3 rounded-full transition-all duration-500 ${isCompleted ? 'bg-primary/30' : 'bg-border'}`} />
                )}
            </div>
        )
    })}
  </div>
);

// --- AI IMPORTER MODAL ---
interface AIImporterModalProps {
    isOpen: boolean;
    onClose: () => void;
    onImport: (data: any[]) => void;
    isDarkMode: boolean;
}

type ImportStep = 'upload' | 'processing' | 'review' | 'error';

const AIImporterModal: React.FC<AIImporterModalProps> = ({ isOpen, onClose, onImport, isDarkMode }) => {
    const [step, setStep] = useState<ImportStep>('upload');
    const [isDragging, setIsDragging] = useState(false);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [extractedData, setExtractedData] = useState<any[]>([]);
    const [filePreview, setFilePreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Reset state on close/open
    useEffect(() => {
        if (isOpen) {
            setStep('upload');
            setErrorMsg(null);
            setExtractedData([]);
            setFilePreview(null);
        }
    }, [isOpen]);

    const handleFile = async (file: File) => {
        if (!file) return;
        
        // Setup Preview
        if (file.type.startsWith('image/')) {
            const url = URL.createObjectURL(file);
            setFilePreview(url);
        } else {
            setFilePreview(null);
        }

        setStep('processing');
        setErrorMsg(null);

        try {
            // Note: Ensure process.env.API_KEY is available in your environment
            const apiKey = process.env.API_KEY;
            if (!apiKey) throw new Error("API Key not found");
            
            const ai = new GoogleGenAI({ apiKey });
            
            const mimeType = file.type;
            const isImage = mimeType.startsWith('image/');
            const isText = mimeType === 'text/csv' || mimeType === 'text/plain' || file.name.endsWith('.csv') || file.name.endsWith('.txt');
            const isPDF = mimeType === 'application/pdf';

            // Base Prompt - Updated to request ARRAY
            const prompt = `Analyze this trading file/image. Extract ALL trade entry details found.
            Return a JSON ARRAY of objects with these keys (use null if not found):
            - pair (string, e.g. "EURUSD")
            - date (string, YYYY-MM-DD)
            - time (string, HH:MM)
            - session (string, e.g. "New York")
            - direction (string, "Long" or "Short")
            - entryPrice (number)
            - exitPrice (number)
            - stopLoss (number)
            - takeProfit (number)
            - lots (number)
            - result (string, "Win", "Loss", "BE", or "Pending")
            
            Respond ONLY with the raw JSON ARRAY. No markdown, no code blocks.`;

            if (isImage || isPDF) {
                const reader = new FileReader();
                reader.readAsDataURL(file);
                reader.onload = async () => {
                    try {
                        const base64Data = (reader.result as string).split(',')[1];
                        const response = await ai.models.generateContent({
                            model: 'gemini-2.5-flash',
                            contents: {
                                parts: [
                                    { inlineData: { mimeType, data: base64Data } },
                                    { text: prompt }
                                ]
                            },
                        });
                        processResponse(response.text);
                    } catch (e: any) {
                        handleError(e.message || "Failed to process file with AI.");
                    }
                };
            } else if (isText) {
                const reader = new FileReader();
                reader.readAsText(file);
                reader.onload = async () => {
                     try {
                        const textContent = reader.result as string;
                        const response = await ai.models.generateContent({
                            model: 'gemini-2.5-flash',
                            contents: { parts: [{ text: prompt + `

FILE CONTENT:
${textContent}` }] },
                        });
                        processResponse(response.text);
                     } catch (e: any) {
                        handleError(e.message || "Failed to process text file.");
                     }
                };
            } else {
                throw new Error("Unsupported file type. Please use Image, PDF, or CSV.");
            }

        } catch (err: any) {
            handleError(err.message || "Failed to analyze file.");
        }
    };

    const processResponse = (jsonString: string) => {
        try {
            // Robust JSON parsing: Remove code blocks if present
            const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
            const data = JSON.parse(cleanJson);
            
            // Normalize to array
            const arr = Array.isArray(data) ? data : [data];
            
            if (arr.length === 0) {
                 throw new Error("No trade data found in the file.");
            }
            setExtractedData(arr);
            setStep('review');
        } catch (e) {
            console.error("JSON Parse Error", e);
            handleError("Could not extract valid trade data. Please ensure the file is clear.");
        }
    };

    const removeTradeAtIndex = (indexToRemove: number) => {
        setExtractedData(prev => prev.filter((_, idx) => idx !== indexToRemove));
    };

    const handleError = (msg: string) => {
        setErrorMsg(msg);
        setStep('error');
    };

    const confirmImport = () => {
        onImport(extractedData);
        onClose();
    };

    const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
    const onDragLeave = () => { setIsDragging(false); };
    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4">
             <div 
                className="w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col transition-all duration-300 bg-card border border-border text-foreground"
                onClick={(e) => e.stopPropagation()}
             >
                 {/* Header */}
                 <div className="p-5 border-b flex justify-between items-center border-border">
                     <div className="flex items-center gap-2">
                         <div className="p-2 bg-primary/10 text-primary rounded-lg">
                             <Brain size={20} />
                         </div>
                         <div>
                             <h3 className="font-bold text-lg leading-tight">AI Trade Importer</h3>
                             <p className="text-xs opacity-50">Upload screenshot or file to auto-fill</p>
                         </div>
                     </div>
                     <button onClick={onClose} className="p-2 rounded-lg hover:bg-muted transition-colors">
                         <X size={20} />
                     </button>
                 </div>

                 {/* Content */}
                 <div className="p-8 min-h-[300px] flex flex-col">
                     
                     {/* STEP 1: UPLOAD */}
                     {step === 'upload' && (
                         <div 
                            className={`flex-1 relative rounded-2xl border-2 border-dashed transition-all duration-200 flex flex-col items-center justify-center py-12 cursor-pointer
                                ${isDragging 
                                    ? 'border-primary bg-primary/10' 
                                    : 'border-border hover:border-primary/50 hover:bg-muted'
                                }
                            `}
                            onDragOver={onDragOver}
                            onDragLeave={onDragLeave}
                            onDrop={onDrop}
                            onClick={() => fileInputRef.current?.click()}
                         >
                             <input 
                                type="file" 
                                ref={fileInputRef}
                                className="hidden" 
                                accept="image/*,application/pdf,.csv,text/plain"
                                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                             />
                             
                             <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${isDragging ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                                 <Upload size={32} />
                             </div>
                             <h4 className="font-bold text-lg mb-1">Click to Upload</h4>
                             <p className="text-sm opacity-50 mb-6 text-center max-w-[200px]">
                                 Drag & drop a Screenshot, CSV, or PDF statement
                             </p>
                             <div className="flex gap-2 opacity-50 text-[10px] uppercase font-bold tracking-wider">
                                 <span>JPG</span> • <span>PNG</span> • <span>PDF</span> • <span>CSV</span>
                             </div>
                         </div>
                     )}

                     {/* STEP 2: PROCESSING */}
                     {step === 'processing' && (
                         <div className="flex-1 flex flex-col items-center justify-center gap-6">
                             <div className="relative">
                                 <div className="w-20 h-20 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                                 <div className="absolute inset-0 flex items-center justify-center">
                                     <Brain size={28} className="text-primary animate-pulse" />
                                 </div>
                             </div>
                             <div className="text-center">
                                 <h4 className="font-bold text-lg mb-1">Analyzing Data...</h4>
                                 <p className="text-sm opacity-50">Gemini is extracting trade details from your file</p>
                             </div>
                         </div>
                     )}

                     {/* STEP 3: REVIEW (Updated for List) */}
                     {step === 'review' && (
                         <div className="flex-1 flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-2">
                             <div className="flex items-center justify-between mb-2">
                                 <h4 className="font-bold flex items-center gap-2">
                                     <CheckCircle2 size={16} className="text-success" /> 
                                     Review Extracted Data ({extractedData.length})
                                 </h4>
                                 {filePreview && (
                                     <span className="text-xs opacity-50 px-2 py-1 border rounded bg-muted">Image Loaded</span>
                                 )}
                             </div>

                             {/* Scrollable Trade List */}
                             <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1 max-h-[300px]">
                                 {extractedData.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center h-full opacity-40">
                                        <p className="text-sm font-bold">No trades selected</p>
                                        <button onClick={() => setStep('upload')} className="text-xs text-primary mt-2 hover:underline">Upload another file</button>
                                    </div>
                                 ) : (
                                     extractedData.map((data, idx) => (
                                     <div key={idx} className="p-4 rounded-xl border flex items-center justify-between bg-muted/50 border-border">
                                          <div className="flex items-center gap-4">
                                              <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${data.direction === 'Long' ? 'bg-success/20 text-success' : 'bg-destructive/20 text-destructive'}`}>
                                                  {data.direction === 'Long' ? 'L' : 'S'}
                                              </div>
                                              <div>
                                                  <div className="flex items-center gap-2">
                                                      <span className="font-bold">{data.pair || "Unknown"}</span>
                                                      <span className="text-xs opacity-50">{data.date || "--"}</span>
                                                  </div>
                                                  <div className="text-xs opacity-60 font-mono mt-0.5">
                                                      @{data.entryPrice} {data.result !== 'Pending' && `• ${data.result}`}
                                                  </div>
                                              </div>
                                          </div>
                                          <div className="flex items-center gap-4">
                                              <span className="block font-mono font-bold text-sm text-right min-w-[60px]">{data.lots || "0"} Lots</span>
                                              <button 
                                                  onClick={() => removeTradeAtIndex(idx)}
                                                  className="p-2 rounded-lg transition-colors hover:bg-destructive/20 text-muted-foreground hover:text-destructive"
                                                  title="Remove trade"
                                              >
                                                  <Trash2 size={16} />
                                              </button>
                                          </div>
                                     </div>
                                 ))
                                 )}
                             </div>

                             <div className="mt-auto flex gap-3 pt-4 border-t border-dashed border-border">
                                 <button 
                                    onClick={() => setStep('upload')}
                                    className="flex-1 py-3 rounded-xl font-bold text-sm border border-border hover:bg-muted"
                                 >
                                     Discard
                                 </button>
                                 <button 
                                    onClick={confirmImport}
                                    disabled={extractedData.length === 0}
                                    className="flex-1 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold text-sm shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
                                 >
                                     Import {extractedData.length} Trades
                                 </button>
                             </div>
                         </div>
                     )}

                     {/* STEP 4: ERROR */}
                     {step === 'error' && (
                         <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center animate-in zoom-in-95">
                             <div className="p-4 rounded-full bg-destructive/10 text-destructive mb-2">
                                 <AlertCircle size={32} />
                             </div>
                             <h4 className="font-bold text-lg">Extraction Failed</h4>
                             <p className="text-sm opacity-60 max-w-xs">{errorMsg}</p>
                             <button 
                                onClick={() => setStep('upload')}
                                className="mt-4 px-6 py-2 rounded-lg font-bold text-sm border transition-all bg-muted border-border hover:bg-card"
                             >
                                 Try Again
                             </button>
                         </div>
                     )}

                 </div>
             </div>
        </div>
    );
};

// --- MAIN LOG TRADE COMPONENT ---

const LogTrade: React.FC<LogTradeProps> = ({ isDarkMode, onSave }) => {
  const [step, setStep] = useState(1);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    pair: '',
    date: new Date().toISOString().split('T')[0],
    time: '09:30',
    session: 'New York Session',
    direction: 'Long' as 'Long' | 'Short',
    entryPrice: '',
    exitPrice: '',
    stopLoss: '',
    takeProfit: '',
    lots: '1.00',
    result: 'Pending' as 'Win' | 'Loss' | 'BE' | 'Pending',
    rating: 0,
    emotions: [] as string[],
    notes: '', // Entry Comment
    exitComment: '',
    planAdherence: 'Followed Exactly',
    tradingMistake: 'None',
    mindset: 'Neutral',
    tags: '',
  });

  // Derived state for live calculations
  const [metrics, setMetrics] = useState({ risk: 0, reward: 0, rr: 0 });

  useEffect(() => {
    const entry = parseFloat(formData.entryPrice);
    const sl = parseFloat(formData.stopLoss);
    const tp = parseFloat(formData.takeProfit);
    const lots = parseFloat(formData.lots) || 0;

    if (entry && sl && tp) {
      const riskPips = Math.abs(entry - sl);
      const rewardPips = Math.abs(tp - entry);
      const rrRatio = riskPips > 0 ? rewardPips / riskPips : 0;
      
      const monetaryRisk = riskPips * 10000 * lots * 10; 
      const monetaryReward = rewardPips * 10000 * lots * 10;

      setMetrics({
        risk: parseFloat(monetaryRisk.toFixed(2)),
        reward: parseFloat(monetaryReward.toFixed(2)),
        rr: parseFloat(rrRatio.toFixed(2))
      });
    } else {
      setMetrics({ risk: 0, reward: 0, rr: 0 });
    }
  }, [formData.entryPrice, formData.stopLoss, formData.takeProfit, formData.lots]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };
  
  const handleImportData = (dataArray: any[]) => {
      // 1. Single Trade Import - Populate Form
      if (dataArray.length === 1) {
          const data = dataArray[0];
          const updates: any = {};
          if (data.pair) updates.pair = data.pair.toUpperCase();
          if (data.date) updates.date = data.date;
          if (data.time) updates.time = data.time;
          if (data.session) updates.session = data.session; 
          if (data.direction) updates.direction = data.direction;
          if (data.entryPrice) updates.entryPrice = data.entryPrice.toString();
          if (data.exitPrice) updates.exitPrice = data.exitPrice.toString();
          if (data.stopLoss) updates.stopLoss = data.stopLoss.toString();
          if (data.takeProfit) updates.takeProfit = data.takeProfit.toString();
          if (data.lots) updates.lots = data.lots.toString();
          if (data.result) updates.result = data.result;
          
          setFormData(prev => ({ ...prev, ...updates }));
          return;
      }

      // 2. Multi-Trade Import - Auto Save
      const newTrades: Trade[] = dataArray.map(data => {
          const entry = parseFloat(data.entryPrice) || 0;
          const sl = parseFloat(data.stopLoss) || 0;
          const tp = parseFloat(data.takeProfit) || 0;
          const lots = parseFloat(data.lots) || 0;
          
          // Basic Calcs
          let simulatedPnL = 0;
          const riskAmount = Math.abs(entry - sl) * 10000 * lots * 10;
          const rewardAmount = Math.abs(entry - tp) * 10000 * lots * 10;
          const rr = (riskAmount > 0 && rewardAmount > 0) ? rewardAmount / riskAmount : 0;

          if (data.result === 'Win') simulatedPnL = rewardAmount;
          if (data.result === 'Loss') simulatedPnL = -riskAmount;

          return {
            id: Date.now().toString() + Math.random().toString().substr(2, 5),
            pair: data.pair?.toUpperCase() || 'UNKNOWN',
            date: data.date || new Date().toISOString().split('T')[0],
            time: data.time || '09:00',
            session: data.session || 'New York Session',
            direction: data.direction || 'Long',
            entryPrice: entry,
            stopLoss: sl,
            takeProfit: tp,
            lots: lots,
            result: data.result || 'Pending',
            pnl: simulatedPnL,
            rr: parseFloat(rr.toFixed(2)),
            rating: 3,
            tags: ['AI Import'],
            planAdherence: 'Followed Exactly',
            tradingMistake: 'None',
            mindset: 'Neutral',
            emotions: []
          };
      });

      onSave(newTrades);
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const initiateSave = () => {
    const entry = parseFloat(formData.entryPrice) || 0;
    const sl = parseFloat(formData.stopLoss) || 0;
    const tp = parseFloat(formData.takeProfit) || 0;
    const lots = parseFloat(formData.lots) || 0;
    
    let simulatedPnL = 0;
    const riskAmount = Math.abs(entry - sl) * 10000 * lots * 10;
    const rewardAmount = Math.abs(entry - tp) * 10000 * lots * 10;

    if (formData.result === 'Win') simulatedPnL = rewardAmount;
    if (formData.result === 'Loss') simulatedPnL = -riskAmount;
    if (formData.result === 'BE') simulatedPnL = 0;

    const newTrade: Trade = {
        id: Date.now().toString(),
        pair: formData.pair.toUpperCase() || 'EURUSD',
        date: formData.date,
        time: formData.time,
        session: formData.session,
        direction: formData.direction,
        entryPrice: entry,
        stopLoss: sl,
        takeProfit: tp,
        lots: lots,
        result: formData.result,
        pnl: simulatedPnL,
        rr: metrics.rr,
        rating: formData.rating,
        tags: formData.tags.split(',').map(t => t.trim()).filter(t => t),
        notes: formData.notes,
        exitComment: formData.exitComment,
        planAdherence: formData.planAdherence as any,
        tradingMistake: formData.tradingMistake,
        mindset: formData.mindset,
        emotions: formData.emotions
    };

    onSave(newTrade);
  };

  // Determine Colors based on Direction
  const isLong = formData.direction === 'Long';

  return (
    <div className="w-full h-full overflow-hidden flex flex-col font-sans bg-background text-foreground">
      
      {/* --- Top Header --- */}
      <div className="h-18 shrink-0 flex items-center justify-between px-8 py-4 z-20 relative bg-card">
        <div className="absolute bottom-0 left-8 right-8 h-px bg-border" />
        <div className="flex items-center gap-4">
          <div className="p-2 rounded-lg bg-primary/10 text-primary">
            <FileText size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight leading-none">Log New Trade</h1>
            <p className="text-xs text-muted-foreground font-medium mt-1">Journal Entry #{new Date().getFullYear()}-{Math.floor(Math.random() * 1000)}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
            <button 
                onClick={() => setIsImportModalOpen(true)}
                className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold border transition-all border-border text-muted-foreground hover:bg-muted hover:text-foreground"
            >
                <Brain size={14} className="text-primary" /> AI Import
            </button>
            <button 
                onClick={initiateSave}
                className="flex items-center gap-2 px-5 py-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg text-sm font-semibold shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
                <Save size={16} /> Save Entry
            </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden relative">
        
        {/* --- Main Scrollable Form Area --- */}
        <div className="flex-1 overflow-y-auto custom-scrollbar">
            <div className="max-w-4xl mx-auto px-8 py-10 pb-32">
                
                <StepIndicator current={step} total={3} isDarkMode={isDarkMode} />

                {/* STEP 1: ENTRY */}
                {step === 1 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                        {/* Grid for basics */}
                        <div className="grid grid-cols-2 gap-6">
                            <InputWrapper>
                                <Label>Pair / Asset</Label>
                                <CustomSelect 
                                    value={formData.pair} 
                                    onChange={v => handleInputChange('pair', v)}
                                    options={[
                                        { value: 'EURUSD', label: 'EURUSD' },
                                        { value: 'GBPUSD', label: 'GBPUSD' },
                                        { value: 'USDJPY', label: 'USDJPY' },
                                        { value: 'XAUUSD', label: 'XAUUSD (Gold)' },
                                        { value: 'BTCUSD', label: 'BTCUSD' },
                                        { value: 'US30', label: 'US30' },
                                        { value: 'NAS100', label: 'NAS100' },
                                    ]}
                                    isDarkMode={isDarkMode}
                                    placeholder="Select Asset"
                                />
                            </InputWrapper>
                            <InputWrapper>
                                <Label>Date & Time</Label>
                                <div className="flex gap-2">
                                    <StyledInput 
                                        type="date"
                                        value={formData.date}
                                        onChange={(e: any) => handleInputChange('date', e.target.value)}
                                        isDarkMode={isDarkMode}
                                        className="flex-1"
                                    />
                                    <StyledInput 
                                        type="time"
                                        value={formData.time}
                                        onChange={(e: any) => handleInputChange('time', e.target.value)}
                                        isDarkMode={isDarkMode}
                                        className="w-24"
                                    />
                                </div>
                            </InputWrapper>
                        </div>

                        <div className="grid grid-cols-2 gap-6">
                             <InputWrapper>
                                <Label>Session</Label>
                                <CustomSelect 
                                    value={formData.session} 
                                    onChange={v => handleInputChange('session', v)}
                                    options={[
                                        { value: 'Asian Session', label: 'Asian Session' },
                                        { value: 'London Session', label: 'London Session' },
                                        { value: 'New York Session', label: 'New York Session' },
                                        { value: 'Close / Dead Zone', label: 'Close / Dead Zone' },
                                    ]}
                                    icon={Clock}
                                    isDarkMode={isDarkMode}
                                />
                             </InputWrapper>
                             <InputWrapper>
                                 <Label>Direction</Label>
                                 <div className="flex gap-2">
                                     {['Long', 'Short'].map(dir => {
                                         const isActive = formData.direction === dir;
                                         return (
                                             <button
                                                 key={dir}
                                                 onClick={() => handleInputChange('direction', dir)}
                                                 className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg border transition-all font-bold text-sm
                                                     ${isActive 
                                                         ? (dir === 'Long' 
                                                             ? 'bg-success border-success text-white shadow-lg shadow-success/20' 
                                                             : 'bg-destructive border-destructive text-white shadow-lg shadow-destructive/20'
                                                           )
                                                         : 'bg-card border-border hover:bg-muted'
                                                     }
                                                 `}
                                             >
                                                 {dir === 'Long' ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                                                 {dir}
                                             </button>
                                         )
                                     })}
                                 </div>
                             </InputWrapper>
                        </div>

                        {/* Price Inputs */}
                        <div className="p-6 rounded-2xl border bg-gradient-to-br from-transparent to-primary/5 transition-colors duration-300 border-dashed">
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                <InputWrapper>
                                    <Label>Entry Price</Label>
                                    <StyledInput 
                                        type="number" step="0.00001"
                                        placeholder="0.0000"
                                        value={formData.entryPrice}
                                        onChange={(e: any) => handleInputChange('entryPrice', e.target.value)}
                                        isDarkMode={isDarkMode}
                                        className="font-mono"
                                    />
                                </InputWrapper>
                                <InputWrapper>
                                    <Label>Stop Loss</Label>
                                    <StyledInput 
                                        type="number" step="0.00001"
                                        placeholder="0.0000"
                                        value={formData.stopLoss}
                                        onChange={(e: any) => handleInputChange('stopLoss', e.target.value)}
                                        isDarkMode={isDarkMode}
                                        className="font-mono text-destructive"
                                    />
                                </InputWrapper>
                                <InputWrapper>
                                    <Label>Take Profit</Label>
                                    <StyledInput 
                                        type="number" step="0.00001"
                                        placeholder="0.0000"
                                        value={formData.takeProfit}
                                        onChange={(e: any) => handleInputChange('takeProfit', e.target.value)}
                                        isDarkMode={isDarkMode}
                                        className="font-mono text-success"
                                    />
                                </InputWrapper>
                                <InputWrapper>
                                    <Label>Position Size (Lots)</Label>
                                    <StyledInput 
                                        type="number" step="0.01"
                                        placeholder="1.00"
                                        value={formData.lots}
                                        onChange={(e: any) => handleInputChange('lots', e.target.value)}
                                        isDarkMode={isDarkMode}
                                        className="font-mono font-bold"
                                    />
                                </InputWrapper>
                            </div>
                        </div>
                    </div>
                )}

                {/* STEP 2: OUTCOME */}
                {step === 2 && (
                    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                        <InputWrapper>
                            <Label>Trade Result</Label>
                            <div className="grid grid-cols-4 gap-3">
                                {['Win', 'Loss', 'BE', 'Pending'].map(res => {
                                    const isActive = formData.result === res;
                                    let colorClass = '';
                                    if (isActive) {
                                        if (res === 'Win') colorClass = 'bg-success border-success text-white';
                                        else if (res === 'Loss') colorClass = 'bg-destructive border-destructive text-white';
                                        else if (res === 'BE') colorClass = 'bg-muted-foreground border-muted-foreground text-white';
                                        else colorClass = 'bg-primary border-primary text-white';
                                    }

                                    return (
                                        <button
                                            key={res}
                                            onClick={() => handleInputChange('result', res)}
                                            className={`py-4 rounded-xl border font-bold text-sm transition-all hover:scale-[1.02] active:scale-[0.98]
                                                ${isActive 
                                                    ? `${colorClass} shadow-lg` 
                                                    : 'bg-card border-border hover:bg-muted'
                                                }
                                            `}
                                        >
                                            {res}
                                        </button>
                                    )
                                })}
                            </div>
                        </InputWrapper>

                        {formData.result !== 'Pending' && (
                             <div className="grid grid-cols-2 gap-6 animate-in slide-in-from-top-2">
                                <InputWrapper>
                                    <Label>Exit Price</Label>
                                    <StyledInput 
                                        type="number" step="0.00001"
                                        placeholder="0.0000"
                                        value={formData.exitPrice}
                                        onChange={(e: any) => handleInputChange('exitPrice', e.target.value)}
                                        isDarkMode={isDarkMode}
                                        className="font-mono"
                                    />
                                </InputWrapper>
                                <InputWrapper>
                                    <Label>Plan Adherence</Label>
                                    <CustomSelect 
                                        value={formData.planAdherence} 
                                        onChange={v => handleInputChange('planAdherence', v)}
                                        options={[
                                            { value: 'Followed Exactly', label: 'Followed Exactly' },
                                            { value: 'Minor Deviation', label: 'Minor Deviation' },
                                            { value: 'Major Deviation', label: 'Major Deviation' },
                                            { value: 'No Plan', label: 'No Plan (Impulse)' },
                                        ]}
                                        isDarkMode={isDarkMode}
                                    />
                                </InputWrapper>
                             </div>
                        )}

                        <InputWrapper>
                            <Label>Trading Mistake?</Label>
                            <CustomSelect 
                                value={formData.tradingMistake} 
                                onChange={v => handleInputChange('tradingMistake', v)}
                                options={[
                                    { value: 'None', label: 'None - Perfect Execution' },
                                    { value: 'FOMO Entry', label: 'FOMO / Chased Price' },
                                    { value: 'Revenge Trading', label: 'Revenge Trading' },
                                    { value: 'Moved Stop Loss', label: 'Moved Stop Loss' },
                                    { value: 'Early Exit', label: 'Exited Too Early' },
                                    { value: 'Overleveraged', label: 'Position Size Too Big' },
                                ]}
                                isDarkMode={isDarkMode}
                            />
                        </InputWrapper>
                    </div>
                )}

                {/* STEP 3: PSYCHOLOGY & NOTES */}
                {step === 3 && (
                     <div className="space-y-8 animate-in fade-in slide-in-from-right-4 duration-300">
                         <div className="grid grid-cols-2 gap-6">
                             <InputWrapper>
                                <Label>Execution Rating</Label>
                                <div className="flex items-center justify-between p-3.5 rounded-lg border bg-card border-border">
                                    {[1, 2, 3, 4, 5].map(star => (
                                        <button 
                                            key={star}
                                            onClick={() => handleInputChange('rating', star)}
                                            className={`p-1 rounded-md transition-all hover:scale-125 ${formData.rating >= star ? 'text-amber-400' : 'text-muted-foreground'}`}
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill={formData.rating >= star ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                        </button>
                                    ))}
                                </div>
                             </InputWrapper>
                             <InputWrapper>
                                <Label>Mindset State</Label>
                                <CustomSelect 
                                    value={formData.mindset} 
                                    onChange={v => handleInputChange('mindset', v)}
                                    options={[
                                        { value: 'Neutral', label: 'Neutral / Flow State' },
                                        { value: 'Anxious', label: 'Anxious / Fearful' },
                                        { value: 'Confident', label: 'Confident / Focused' },
                                        { value: 'Greedy', label: 'Greedy / Overconfident' },
                                        { value: 'Frustrated', label: 'Frustrated / Tilted' },
                                        { value: 'Tired', label: 'Tired / Distracted' },
                                    ]}
                                    icon={Brain}
                                    isDarkMode={isDarkMode}
                                />
                             </InputWrapper>
                         </div>

                         <InputWrapper>
                            <Label>Tags (Comma separated)</Label>
                            <StyledInput 
                                placeholder="e.g. Trend Follow, London Open, A+ Setup"
                                value={formData.tags}
                                onChange={(e: any) => handleInputChange('tags', e.target.value)}
                                isDarkMode={isDarkMode}
                                icon={Hash}
                            />
                         </InputWrapper>

                         <InputWrapper>
                             <Label>Trade Narrative / Notes</Label>
                             <StyledTextArea 
                                placeholder="Describe your thought process, what you saw, and how you managed the trade..."
                                value={formData.notes}
                                onChange={(e: any) => handleInputChange('notes', e.target.value)}
                                isDarkMode={isDarkMode}
                             />
                         </InputWrapper>
                     </div>
                )}

                {/* Footer Navigation */}
                <div className="flex justify-between pt-10 mt-10 border-t border-dashed border-border">
                    <button 
                        onClick={prevStep}
                        disabled={step === 1}
                        className={`px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center gap-2 ${step === 1 ? 'opacity-0 pointer-events-none' : 'hover:bg-muted text-muted-foreground'}`}
                    >
                        <ChevronLeft size={16} /> Previous
                    </button>
                    
                    {step < 3 ? (
                        <button 
                            onClick={nextStep}
                            className="px-8 py-3 bg-foreground text-background hover:bg-foreground/80 rounded-xl font-bold text-sm shadow-lg transition-all flex items-center gap-2"
                        >
                            Next Step <ChevronRight size={16} />
                        </button>
                    ) : (
                        <button 
                            onClick={initiateSave}
                            className="px-8 py-3 bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl font-bold text-sm shadow-lg shadow-primary/20 transition-all flex items-center gap-2"
                        >
                            <Save size={16} /> Save Journal Entry
                        </button>
                    )}
                </div>
            </div>
        </div>

        {/* --- Right Panel: Full Length Live Ticket Preview --- */}
        <div className="w-96 border-l flex flex-col shrink-0 transition-colors bg-card border-border">
            <div className="p-6 border-b flex items-center justify-between border-border">
                 <div className="flex items-center gap-2">
                     <ScanLine size={18} className="text-muted-foreground" />
                     <h3 className="font-bold text-sm">Ticket Preview</h3>
                 </div>
                 <div className="flex gap-1">
                     <div className="w-2 h-2 rounded-full bg-destructive" />
                     <div className="w-2 h-2 rounded-full bg-amber-500" />
                     <div className="w-2 h-2 rounded-full bg-success" />
                 </div>
            </div>
            
            <div className="flex-1 p-6 bg-muted/50 overflow-hidden flex flex-col">
                {/* Full Length Ticket Card */}
                <div className="flex-1 rounded-2xl border flex flex-col shadow-xl overflow-hidden relative bg-card border-border">
                    
                    {/* Ticket Header */}
                    <div className="p-6 border-b text-center border-border bg-muted/50">
                         <h4 className="text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Trade Execution</h4>
                         <h2 className="text-4xl font-black tracking-tight">{formData.pair || '---'}</h2>
                         <div className={`inline-flex items-center gap-1 mt-3 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide
                             ${isLong 
                                 ? 'bg-success/10 text-success border border-success/20' 
                                 : formData.direction === 'Short' ? 'bg-destructive/10 text-destructive border border-destructive/20' : 'bg-muted/10 text-muted-foreground'
                             }
                         `}>
                             {formData.direction === 'Long' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                             {formData.direction.toUpperCase()}
                         </div>
                    </div>

                    {/* Ticket Body */}
                    <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar relative">
                        {/* Watermark */}
                        <div className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none">
                            <Hash size={200} />
                        </div>

                        {/* Order Details */}
                        <div className="space-y-4 relative z-10">
                            <div className="flex justify-between items-center py-2 border-b border-dashed border-border">
                                <span className="text-xs font-bold opacity-50">ENTRY PRICE</span>
                                <span className="font-mono font-bold text-lg">{formData.entryPrice || '---'}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-dashed border-border">
                                <span className="text-xs font-bold opacity-50">LOT SIZE</span>
                                <span className="font-mono font-bold text-lg">{formData.lots}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-dashed border-border">
                                <span className="text-xs font-bold opacity-50">SESSION</span>
                                <span className="font-bold text-sm text-right">{formData.session.replace(' Session', '')}</span>
                            </div>
                            <div className="flex justify-between items-center py-2 border-b border-dashed border-border">
                                <span className="text-xs font-bold opacity-50">DATE</span>
                                <span className="font-mono font-bold text-sm">{formData.date}</span>
                            </div>
                        </div>

                        {/* Risk / Reward Section */}
                        <div className="p-4 rounded-xl border relative z-10 bg-background border-border">
                             <div className="flex justify-between items-center mb-4">
                                 <span className="text-xs font-bold uppercase opacity-50">Risk Analysis</span>
                                 <span className={`text-xs font-bold px-2 py-0.5 rounded ${metrics.rr >= 2 ? 'bg-success text-white' : 'bg-muted-foreground text-white'}`}>
                                     {metrics.rr}R
                                 </span>
                             </div>
                             <div className="space-y-3">
                                 <div className="flex justify-between items-center">
                                     <span className="text-xs font-bold text-destructive">RISK</span>
                                     <span className="font-mono font-bold text-destructive">-${metrics.risk}</span>
                                 </div>
                                 <div className="w-full h-1.5 rounded-full bg-muted overflow-hidden flex">
                                     <div className="h-full bg-destructive w-1/3" />
                                     <div className="h-full bg-success flex-1" />
                                 </div>
                                 <div className="flex justify-between items-center">
                                     <span className="text-xs font-bold text-success">REWARD</span>
                                     <span className="font-mono font-bold text-success">+${metrics.reward}</span>
                                 </div>
                             </div>
                        </div>
                    </div>

                    {/* Ticket Footer */}
                    <div className="p-4 border-t border-dashed relative border-border bg-muted/50">
                         {/* Punch Holes Visual */}
                         <div className="absolute -top-3 -left-3 w-6 h-6 rounded-full bg-background" />
                         <div className="absolute -top-3 -right-3 w-6 h-6 rounded-full bg-background" />
                         
                         <div className="flex justify-between items-center">
                             <div className="text-xs font-bold opacity-50">
                                 ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}
                             </div>
                             {(formData.result === 'Win' || formData.result === 'Loss') && (
                                <div className={`px-3 py-1 rounded font-mono font-bold ${formData.result === 'Win' ? 'bg-success text-white' : 'bg-destructive text-white'}`}>
                                    {formData.result === 'Win' ? '+' : '-'}${formData.result === 'Win' ? metrics.reward : metrics.risk}
                                </div>
                             )}
                         </div>
                    </div>
                </div>
            </div>
        </div>

      </div>

      {/* Modals */}
      <AIImporterModal 
        isOpen={isImportModalOpen} 
        onClose={() => setIsImportModalOpen(false)} 
        onImport={handleImportData}
        isDarkMode={isDarkMode} 
      />
    </div>
  );
};

export default LogTrade;