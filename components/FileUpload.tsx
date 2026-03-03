import React, { useCallback } from 'react';
import { UploadCloud, FileText, AlertCircle, X, ArrowRight, Trash2 } from 'lucide-react';

interface FileUploadProps {
  onFilesSelect: (files: File[]) => void;
  onRemoveFile: (index: number) => void;
  selectedFiles: File[];
  onAnalyze: () => void;
  onClear: () => void;
  isAnalyzing: boolean;
}

const FileUpload: React.FC<FileUploadProps> = ({ 
  onFilesSelect, 
  onRemoveFile,
  selectedFiles, 
  onAnalyze, 
  onClear, 
  isAnalyzing 
}) => {
  
  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFilesSelect(Array.from(e.target.files));
    }
  }, [onFilesSelect]);

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // State: Files Selected (List View)
  if (selectedFiles.length > 0) {
    return (
      <div className="w-full max-w-2xl mx-auto animate-fade-in">
        <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
          <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h3 className="font-semibold text-slate-700 flex items-center gap-2">
              <FileText size={18} className="text-blue-500" />
              Documenti caricati ({selectedFiles.length})
            </h3>
            {!isAnalyzing && (
              <button 
                onClick={onClear}
                className="text-xs text-red-500 hover:text-red-700 font-medium flex items-center gap-1 px-2 py-1 rounded hover:bg-red-50 transition-colors"
              >
                <Trash2 size={14} /> Svuota tutto
              </button>
            )}
          </div>

          <div className="max-h-[300px] overflow-y-auto p-4 space-y-3 custom-scrollbar">
            {selectedFiles.map((file, index) => (
              <div key={`${file.name}-${index}`} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl shadow-sm hover:border-blue-100 transition-colors">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-500 shrink-0">
                    <FileText size={20} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-800 text-sm truncate">{file.name}</p>
                    <p className="text-xs text-slate-400">{formatFileSize(file.size)}</p>
                  </div>
                </div>
                {!isAnalyzing && (
                  <button 
                    onClick={() => onRemoveFile(index)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    title="Rimuovi file"
                  >
                    <X size={18} />
                  </button>
                )}
              </div>
            ))}
            
            {!isAnalyzing && (
               <div className="relative border-2 border-dashed border-slate-200 rounded-xl bg-slate-50 p-4 transition-all hover:border-blue-400 hover:bg-blue-50 group cursor-pointer text-center">
                  <input
                    type="file"
                    accept="application/pdf"
                    multiple
                    onChange={handleInputChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <span className="text-sm text-slate-500 font-medium group-hover:text-blue-600 flex items-center justify-center gap-2">
                    <UploadCloud size={16} /> Aggiungi altri file
                  </span>
               </div>
            )}
          </div>

          <div className="p-6 bg-slate-50 border-t border-slate-100">
            <button 
              onClick={onAnalyze}
              disabled={isAnalyzing}
              className="w-full py-4 px-6 rounded-xl bg-blue-600 text-white font-bold text-lg hover:bg-blue-700 shadow-lg shadow-blue-600/20 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-70 disabled:cursor-wait"
            >
              {isAnalyzing ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                  <span>Elaborazione di {selectedFiles.length} bollette in corso...</span>
                </>
              ) : (
                <>
                  <span>Analizza {selectedFiles.length} Bollette</span>
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </div>
          
          {isAnalyzing && (
            <div className="bg-blue-50/50 p-3 text-center border-t border-blue-100">
               <p className="text-xs text-blue-600 animate-pulse font-medium">
                 L'intelligenza artificiale sta leggendo i tuoi documenti...
               </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  // State: No File (Dropzone)
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative border-2 border-dashed border-slate-300 rounded-xl bg-white p-10 transition-all hover:border-blue-500 hover:bg-blue-50 group shadow-sm cursor-pointer">
        <input
          type="file"
          accept="application/pdf"
          multiple
          onChange={handleInputChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />
        
        <div className="flex flex-col items-center justify-center text-center space-y-4">
          <div className="p-4 bg-slate-100 text-slate-500 rounded-full group-hover:bg-blue-100 group-hover:text-blue-600 group-hover:scale-110 transition-all duration-200">
            <UploadCloud size={32} />
          </div>
          
          <div className="space-y-1">
            <h3 className="text-xl font-semibold text-slate-800">
              Carica le tue bollette
            </h3>
            <p className="text-slate-500 text-sm">
              Trascina qui i PDF o clicca per selezionare (anche multipli)
            </p>
          </div>
        </div>
      </div>
      
      <div className="mt-4 flex items-start gap-3 p-4 bg-amber-50 text-amber-700 rounded-lg text-sm border border-amber-100">
        <AlertCircle size={18} className="shrink-0 mt-0.5" />
        <p>
          Supporta caricamento multiplo. L'AI analizzerà ogni documento separatamente per offrirti un quadro completo.
        </p>
      </div>
    </div>
  );
};

export default FileUpload;