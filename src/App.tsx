import React, { useState, useRef } from 'react';
import { Upload, Image as ImageIcon, Wand2, Loader2, Download, Sparkles, RefreshCw, CheckCircle2 } from 'lucide-react';
import { generateHeadshot, editImage } from './services/gemini';
import { motion, AnimatePresence } from 'motion/react';

const STYLES = [
  { id: 'corporate', name: 'Corporate Grey Backdrop', description: 'Classic, professional studio look' },
  { id: 'tech', name: 'Modern Tech Office', description: 'Bright, contemporary workspace' },
  { id: 'outdoor', name: 'Outdoor Natural Light', description: 'Soft, flattering daylight' },
  { id: 'minimalist', name: 'Minimalist White Studio', description: 'Clean, distraction-free' },
];

export default function App() {
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0].name);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSourceImage(reader.result as string);
        setResultImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!sourceImage) return;
    setIsGenerating(true);
    setError(null);
    try {
      const result = await generateHeadshot(sourceImage, selectedStyle);
      setResultImage(result);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to generate headshot.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEdit = async () => {
    if (!resultImage || !editPrompt.trim()) return;
    setIsEditing(true);
    setError(null);
    try {
      const result = await editImage(resultImage, editPrompt);
      setResultImage(result);
      setEditPrompt('');
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to edit image.");
    } finally {
      setIsEditing(false);
    }
  };

  const downloadImage = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'professional-headshot.png';
    link.click();
  };

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <header className="border-b border-zinc-200 bg-white px-6 py-4 flex items-center justify-between sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/20">
            <Sparkles size={20} />
          </div>
          <h1 className="font-semibold text-xl tracking-tight">HeadshotPro AI</h1>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left Column: Input */}
        <div className="lg:col-span-5 space-y-8">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight mb-3">Create your professional headshot</h2>
            <p className="text-zinc-500 leading-relaxed">Upload a casual selfie and let AI transform it into a polished corporate portrait in seconds.</p>
          </div>

          {/* Upload Area */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-zinc-700 uppercase tracking-wider">1. Upload Selfie</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all duration-200 ${sourceImage ? 'border-indigo-200 bg-indigo-50/50' : 'border-zinc-200 hover:border-indigo-300 hover:bg-zinc-50'}`}
            >
              {sourceImage ? (
                <div className="relative w-48 h-48 mx-auto rounded-2xl overflow-hidden shadow-md group">
                  <img src={sourceImage} alt="Source" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-sm font-medium backdrop-blur-sm">
                    Change Image
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-4 py-6">
                  <div className="w-16 h-16 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 shadow-inner">
                    <Upload size={28} />
                  </div>
                  <div>
                    <p className="font-medium text-zinc-900 text-lg">Click to upload</p>
                    <p className="text-sm text-zinc-500 mt-1">PNG, JPG up to 10MB</p>
                  </div>
                </div>
              )}
              <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
            </div>
          </div>

          {/* Style Selection */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-zinc-700 uppercase tracking-wider">2. Choose Style</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STYLES.map(style => (
                <button
                  key={style.id}
                  onClick={() => setSelectedStyle(style.name)}
                  className={`p-4 rounded-2xl border text-left transition-all duration-200 relative overflow-hidden ${selectedStyle === style.name ? 'border-indigo-600 ring-1 ring-indigo-600 bg-indigo-50/30 shadow-sm' : 'border-zinc-200 hover:border-zinc-300 bg-white hover:bg-zinc-50'}`}
                >
                  {selectedStyle === style.name && (
                    <div className="absolute top-4 right-4 text-indigo-600">
                      <CheckCircle2 size={18} />
                    </div>
                  )}
                  <div className={`font-medium pr-6 ${selectedStyle === style.name ? 'text-indigo-900' : 'text-zinc-900'}`}>{style.name}</div>
                  <div className="text-xs text-zinc-500 mt-1.5 leading-relaxed">{style.description}</div>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={!sourceImage || isGenerating}
            className="w-full py-4 px-6 bg-zinc-900 hover:bg-zinc-800 disabled:bg-zinc-200 disabled:text-zinc-400 text-white rounded-2xl font-medium transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-zinc-900/20 disabled:shadow-none active:scale-[0.98]"
          >
            {isGenerating ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Generating Headshot...
              </>
            ) : (
              <>
                <Wand2 size={20} />
                Generate Headshot
              </>
            )}
          </button>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="p-4 rounded-2xl bg-red-50 text-red-600 text-sm border border-red-100 flex items-start gap-3"
              >
                <div className="mt-0.5 shrink-0">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <p>{error}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column: Output & Editing */}
        <div className="lg:col-span-7">
          <div className="bg-white border border-zinc-200 rounded-[2rem] p-6 shadow-xl shadow-zinc-200/50 min-h-[600px] flex flex-col h-full">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-medium flex items-center gap-2 text-zinc-800">
                <ImageIcon size={20} className="text-zinc-400" />
                Result
              </h3>
              {resultImage && (
                <button 
                  onClick={downloadImage}
                  className="text-sm px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-full font-medium transition-colors flex items-center gap-2"
                >
                  <Download size={16} /> Download
                </button>
              )}
            </div>
            
            <div className="flex-1 flex flex-col items-center justify-center bg-zinc-50 rounded-3xl border border-zinc-100 overflow-hidden relative">
              <AnimatePresence mode="wait">
                {resultImage ? (
                  <motion.img 
                    key="result"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    src={resultImage} 
                    alt="Generated Headshot" 
                    className="w-full h-full object-cover" 
                  />
                ) : isGenerating ? (
                  <motion.div 
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-6 text-zinc-400"
                  >
                    <div className="relative">
                      <div className="absolute inset-0 bg-indigo-200 rounded-full blur-xl animate-pulse"></div>
                      <Loader2 size={48} className="animate-spin text-indigo-600 relative z-10" />
                    </div>
                    <p className="text-sm font-medium text-zinc-500 animate-pulse">Applying professional style...</p>
                  </motion.div>
                ) : (
                  <motion.div 
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center text-zinc-400 p-8"
                  >
                    <div className="w-24 h-24 rounded-full bg-zinc-100 flex items-center justify-center mx-auto mb-6">
                      <ImageIcon size={40} className="text-zinc-300" />
                    </div>
                    <p className="text-zinc-500 font-medium">Your generated headshot will appear here</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Editing Overlay Loading State */}
              <AnimatePresence>
                {isEditing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10"
                  >
                    <RefreshCw size={32} className="animate-spin text-indigo-600 mb-4" />
                    <p className="text-sm font-medium text-zinc-700">Applying edits...</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Editing Section */}
            <AnimatePresence>
              {resultImage && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 pt-6 border-t border-zinc-100 overflow-hidden"
                >
                  <label className="block text-sm font-semibold text-zinc-700 uppercase tracking-wider mb-3">Refine Image with AI</label>
                  <div className="flex gap-3">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={editPrompt}
                        onChange={(e) => setEditPrompt(e.target.value)}
                        placeholder="e.g., Add a retro filter, make the tie blue..."
                        className="w-full pl-4 pr-10 py-3.5 bg-zinc-50 border border-zinc-200 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600/20 focus:border-indigo-600 transition-all placeholder:text-zinc-400"
                        onKeyDown={(e) => e.key === 'Enter' && handleEdit()}
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400">
                        <Sparkles size={16} />
                      </div>
                    </div>
                    <button
                      onClick={handleEdit}
                      disabled={!editPrompt.trim() || isEditing}
                      className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white rounded-2xl font-medium transition-all duration-200 flex items-center justify-center min-w-[120px] shadow-md shadow-indigo-600/20 disabled:shadow-none active:scale-[0.98]"
                    >
                      {isEditing ? <Loader2 size={18} className="animate-spin" /> : 'Apply Edit'}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
