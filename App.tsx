import React, { useState } from 'react';
import { BillData, AppState } from './types';
import FileUpload from './components/FileUpload';
import Dashboard from './components/Dashboard';
import { parseBillWithGemini } from './services/geminiService';
import { Zap, AlertTriangle, Info } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [billsData, setBillsData] = useState<BillData[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Add files to the existing list
  const handleFilesSelect = (files: File[]) => {
    // Avoid duplicates based on name and size
    const newFiles = files.filter(
      newFile => !selectedFiles.some(f => f.name === newFile.name && f.size === newFile.size)
    );
    
    if (newFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...newFiles]);
      setAppState(AppState.FILE_SELECTED);
      setErrorMessage(null);
    }
  };

  const removeFile = (index: number) => {
    const newFiles = [...selectedFiles];
    newFiles.splice(index, 1);
    setSelectedFiles(newFiles);
    if (newFiles.length === 0) {
      setAppState(AppState.IDLE);
    }
  };

  const clearFiles = () => {
    setSelectedFiles([]);
    setAppState(AppState.IDLE);
    setErrorMessage(null);
  }

  const startAnalysis = async () => {
    if (selectedFiles.length === 0) return;

    setAppState(AppState.ANALYZING);
    setErrorMessage(null);
    setBillsData([]);

    const results: BillData[] = [];
    const errors: string[] = [];

    try {
      // Process files sequentially to avoid overwhelming browser/API limits if many
      for (const file of selectedFiles) {
        try {
          const base64Data = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const result = reader.result as string;
              const base64 = result.split(',')[1];
              resolve(base64);
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });

          const data = await parseBillWithGemini(base64Data, file.type);
          results.push(data);
        } catch (err) {
          console.error(`Error processing file ${file.name}:`, err);
          errors.push(file.name);
        }
      }

      if (results.length > 0) {
        // Sort by date (descending)
        results.sort((a, b) => new Date(b.periodStart).getTime() - new Date(a.periodStart).getTime());
        setBillsData(results);
        setAppState(AppState.SUCCESS);
        
        if (errors.length > 0) {
          setErrorMessage(`Analisi completata, ma impossibile leggere: ${errors.join(', ')}`);
        }
      } else {
        throw new Error("Nessun file è stato elaborato correttamente.");
      }

    } catch (error) {
      console.error(error);
      setAppState(AppState.ERROR);
      setErrorMessage("Si è verificato un errore critico durante l'analisi. Riprova.");
    }
  };

  const resetApp = () => {
    setAppState(AppState.IDLE);
    setSelectedFiles([]);
    setBillsData([]);
    setErrorMessage(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100">
      
      {/* Top Navigation Bar */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={resetApp}>
            <div className="bg-blue-600 p-1.5 rounded-lg text-white shadow-lg shadow-blue-600/20">
              <Zap size={20} fill="currentColor" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-800">
              Eco<span className="text-blue-600">Lettura</span>
            </span>
          </div>
          <div className="hidden md:flex items-center gap-4 text-sm font-medium text-slate-500">
             <span>Powered by Gemini 2.5</span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* State: IDLE or FILE_SELECTED or ANALYZING or ERROR */}
        {(appState === AppState.IDLE || appState === AppState.FILE_SELECTED || appState === AppState.ANALYZING || appState === AppState.ERROR) && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in-up">
            
            <div className="text-center mb-10 max-w-2xl">
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
                Gestione Bollette <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  con Intelligenza Artificiale
                </span>
              </h1>
              <p className="text-lg text-slate-600">
                Carica una o più bollette (PDF). L'IA analizzerà i consumi, separerà il Canone TV ed estrarrà i dati storici per te.
              </p>
            </div>

            <FileUpload 
              onFilesSelect={handleFilesSelect} 
              onRemoveFile={removeFile}
              selectedFiles={selectedFiles}
              onAnalyze={startAnalysis}
              onClear={clearFiles}
              isAnalyzing={appState === AppState.ANALYZING} 
            />

            {errorMessage && (
              <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-3 text-amber-800 max-w-lg animate-shake">
                <AlertTriangle size={20} />
                <span>{errorMessage}</span>
              </div>
            )}
            
            {/* Features Grid (Only show when IDLE) */}
            {appState === AppState.IDLE && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16 text-left w-full max-w-4xl">
                    <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-10 h-10 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 mb-3">
                            <Zap size={20} />
                        </div>
                        <h3 className="font-semibold text-slate-800 mb-1">Analisi Multipla</h3>
                        <p className="text-sm text-slate-500">Carica tutte le bollette dell'anno in una volta sola per un controllo completo.</p>
                    </div>
                    <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-10 h-10 bg-green-50 rounded-lg flex items-center justify-center text-green-600 mb-3">
                            <Info size={20} />
                        </div>
                        <h3 className="font-semibold text-slate-800 mb-1">Trasparenza Costi</h3>
                        <p className="text-sm text-slate-500">Separazione automatica del Canone TV e grafici dettagliati dei costi.</p>
                    </div>
                    <div className="p-5 bg-white rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                        <div className="w-10 h-10 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 mb-3">
                            <Zap size={20} />
                        </div>
                        <h3 className="font-semibold text-slate-800 mb-1">Gemini AI Inside</h3>
                        <p className="text-sm text-slate-500">Tecnologia avanzata per estrarre dati precisi anche dai PDF più complessi.</p>
                    </div>
                </div>
            )}

          </div>
        )}

        {/* State: SUCCESS */}
        {appState === AppState.SUCCESS && billsData.length > 0 && (
          <Dashboard results={billsData} onReset={resetApp} />
        )}

      </main>

      <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
          <div className="max-w-6xl mx-auto px-4 text-center text-slate-400 text-sm">
              <p>&copy; {new Date().getFullYear()} EcoLettura. Non siamo affiliati con alcun fornitore di energia.</p>
          </div>
      </footer>
    </div>
  );
};

export default App;