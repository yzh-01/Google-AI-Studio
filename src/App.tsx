/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Volume2, Loader2, Sparkles, Image as ImageIcon, Play, Pause, RefreshCw, Copy, Check } from 'lucide-react';

// Design Palette - Natural Tones
const THEME = {
  bg: 'bg-natural-bg',
  sidebar: 'bg-natural-sidebar',
  accent: 'text-natural-accent',
  accentBg: 'bg-natural-accent',
  text: 'text-natural-text',
  muted: 'text-natural-muted',
  border: 'border-natural-border',
  label: 'text-natural-label',
  serif: 'font-serif',
  sans: 'font-sans',
};

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [story, setStory] = useState<string | null>(null);
  const [audioBase64, setAudioBase64] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setImage(event.target?.result as string);
        setStory(null);
        setAudioBase64(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateStory = async () => {
    if (!image) return;
    setIsGenerating(true);
    setError(null);
    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setStory(data.story);
    } catch (err) {
      setError('The muse is silent. Please try again.');
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateAudio = async () => {
    if (!story) return;
    setIsPlaying(true);
    try {
      const response = await fetch('/api/generate-audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: story }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setAudioBase64(data.audio);
    } catch (err) {
      console.error('Narration failed:', err);
      setIsPlaying(false);
    }
  };

  useEffect(() => {
    if (audioBase64) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
      audio.onended = () => setIsPlaying(false);
      audio.onplay = () => setIsPlaying(true);
      audio.onpause = () => setIsPlaying(false);
      audioRef.current = audio;
      audio.play();
    }
  }, [audioBase64]);

  const togglePlayback = () => {
    if (!audioRef.current) {
      if (story && !audioBase64) {
        generateAudio();
      }
      return;
    }
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  const copyToClipboard = () => {
    if (story) {
      navigator.clipboard.writeText(story);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const reset = () => {
    setImage(null);
    setStory(null);
    setAudioBase64(null);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
  };

  return (
    <div className={`h-screen w-full flex flex-col ${THEME.bg} ${THEME.sans} ${THEME.text} overflow-hidden`}>
      {/* Header Navigation */}
      <nav className={`flex items-center justify-between px-8 py-5 border-b ${THEME.border} bg-white/50 backdrop-blur-sm relative z-20`}>
        <div className="flex items-center gap-3">
          <div className={`${THEME.accentBg} w-10 h-10 rounded-full flex items-center justify-center shadow-lg shadow-natural-accent/20`}>
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <span className={`${THEME.serif} text-xl font-semibold tracking-tight`}>Ink & Image</span>
        </div>
        <div className={`flex gap-8 text-sm font-medium ${THEME.muted}`}>
          <button onClick={reset} className={`${THEME.accent} border-b border-natural-accent`}>New Story</button>
          <a href="#" className="hover:text-natural-text transition-colors">Library</a>
          <a href="#" className="hover:text-natural-text transition-colors">Settings</a>
        </div>
      </nav>

      <main className="flex-1 flex overflow-hidden">
        <AnimatePresence mode="wait">
          {!image ? (
            <motion.div
              key="uploader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col items-center justify-center p-12 bg-gradient-to-br from-natural-bg to-natural-sidebar"
            >
              <div className="w-full max-w-xl text-center space-y-12">
                <div className="space-y-6">
                  <h1 className={`${THEME.serif} text-6xl text-natural-text italic leading-tight`}>
                    Every image has <br/> <span className="text-natural-accent">a secret worth telling.</span>
                  </h1>
                  <p className={`${THEME.sans} text-natural-muted text-lg max-w-md mx-auto leading-relaxed`}>
                    Upload a scene. Let the AI breathe life into the silence of pixels through evocative narration.
                  </p>
                </div>

                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className={`bg-white/40 border border-natural-border rounded-[2.5rem] p-20 cursor-pointer hover:bg-white/60 hover:border-natural-accent/30 transition-all group relative overflow-hidden shadow-sm`}
                >
                  <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                  <div className="flex flex-col items-center space-y-6 relative z-10">
                    <div className="w-16 h-16 rounded-full bg-natural-sidebar flex items-center justify-center border border-natural-border group-hover:bg-natural-accent group-hover:text-white transition-all group-hover:scale-110 shadow-sm">
                      <Upload className="w-8 h-8" />
                    </div>
                    <div className="space-y-1">
                      <p className="text-natural-text font-medium text-lg tracking-tight">Select your source imagery</p>
                      <p className="text-natural-muted text-sm">PNG, JPG, or WEBP up to 10MB</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="flex-1 flex overflow-hidden w-full">
              {/* Left Sidebar: Image & Analysis */}
              <motion.div 
                initial={{ x: -420 }}
                animate={{ x: 0 }}
                className={`w-[420px] ${THEME.sidebar} p-8 flex flex-col border-r ${THEME.border} overflow-y-auto`}
              >
                <div className="mb-8">
                  <h3 className={`text-[10px] uppercase tracking-[0.2em] font-bold ${THEME.label} mb-6`}>Input Visual</h3>
                  <div className="relative aspect-[4/5] rounded-[32px] bg-natural-border shadow-inner overflow-hidden group">
                    <img src={image} alt="Source" className="absolute inset-0 w-full h-full object-cover filter contrast-[1.05] sepia-[0.05]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent"></div>
                    <div className="absolute bottom-6 left-6 text-white">
                      <p className="text-[10px] font-medium opacity-80 uppercase tracking-widest">Image Source</p>
                      <p className={`${THEME.serif} text-lg italic`}>Atmospheric Reference</p>
                    </div>
                  </div>
                </div>

                <div className="flex-1 flex flex-col space-y-8">
                  <div className="space-y-4">
                    <h3 className={`text-[10px] uppercase tracking-[0.2em] font-bold ${THEME.label}`}>Mood Spectrum</h3>
                    <div className="flex flex-wrap gap-2">
                      {['Cinematic', 'Atmospheric', 'Evocative', 'Immersive'].map(tag => (
                        <span key={tag} className={`px-4 py-1.5 bg-white/60 text-natural-accent rounded-full text-xs font-semibold border border-natural-border ring-1 ring-black/5`}>
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className={`p-5 bg-white/40 rounded-2xl border ${THEME.border} text-sm leading-relaxed ${THEME.muted} shadow-sm italic`}>
                    <span className="font-bold text-natural-text not-italic">Narrative Note:</span> The AI analyzes tonal values and spatial depth to construct sensory-rich opening prose.
                  </div>

                  <button 
                    onClick={reset}
                    className={`mt-auto flex items-center justify-center gap-2 px-6 py-3 border border-natural-border rounded-xl text-xs font-bold uppercase tracking-widest ${THEME.muted} hover:bg-white hover:text-natural-accent transition-all`}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Upload New</span>
                  </button>
                </div>
              </motion.div>

              {/* Right Section: Ghostwritten Content */}
              <div className="flex-1 p-12 lg:p-20 flex flex-col justify-center items-center relative bg-[#FDFBF7]">
                {/* Decorative Elements */}
                <div className="absolute top-20 right-20 w-48 h-48 opacity-[0.03] pointer-events-none">
                  <ImageIcon className="w-full h-full text-natural-accent" />
                </div>

                <div className="max-w-xl w-full">
                  {!story && !isGenerating ? (
                    <div className="text-center space-y-10">
                      <div className="space-y-4">
                        <h2 className={`${THEME.serif} text-5xl text-natural-text leading-tight italic`}>The silence waits.</h2>
                        <p className={`${THEME.muted} text-lg font-medium tracking-tight`}>Translate the visual into the visceral.</p>
                      </div>
                      <button
                        onClick={generateStory}
                        className={`flex items-center gap-3 px-10 py-5 ${THEME.accentBg} text-white rounded-full transition-all shadow-xl shadow-natural-accent/20 hover:scale-105 active:scale-95 group mx-auto font-semibold`}
                      >
                        <Sparkles className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        <span className="tracking-wide">Ghostwrite Opening</span>
                      </button>
                    </div>
                  ) : null}

                  {isGenerating && (
                    <div className="text-center space-y-8 py-12">
                      <div className="relative w-16 h-16 mx-auto">
                        <Loader2 className="w-16 h-16 text-natural-accent animate-spin" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-2 h-2 bg-natural-accent rounded-full animate-ping" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <p className={`text-[10px] uppercase tracking-[0.4em] font-black ${THEME.label}`}>Weaving Narrative</p>
                        <p className={`${THEME.muted} italic text-sm`}>Observing shadows, feeling textures...</p>
                      </div>
                    </div>
                  )}

                  {story && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="relative"
                    >
                      <header className="mb-12 text-center">
                        <h2 className={`${THEME.serif} text-4xl italic text-natural-text mb-2 tracking-tight`}>Visual Echoes</h2>
                        <p className={`text-[10px] ${THEME.label} uppercase tracking-[0.4em] font-bold`}>Opening Passage</p>
                      </header>

                      <div className="relative group/story">
                         <p className={`${THEME.serif} text-3.5xl leading-[1.65] text-[#4A463F] selection:bg-natural-accent/10 mb-16 relative z-10`}>
                          <span className="text-7xl font-bold float-left mr-4 mt-2 text-natural-accent leading-[0.8]">{story.charAt(0)}</span>
                          {story.slice(1)}
                        </p>

                        {/* Controls */}
                        <div className="flex items-center justify-center gap-4">
                          <button 
                            onClick={togglePlayback}
                            className={`flex items-center gap-4 px-10 py-5 ${isPlaying ? 'bg-natural-text' : THEME.accentBg} hover:opacity-90 text-white rounded-full transition-all shadow-xl shadow-natural-accent/10 group`}
                          >
                            {isPlaying ? (
                              <div className="flex gap-1 h-4 items-center">
                                <motion.div animate={{ height: [4, 16, 4] }} transition={{ repeat: Infinity, duration: 0.5 }} className="w-1 bg-white rounded-full" />
                                <motion.div animate={{ height: [12, 4, 12] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.1 }} className="w-1 bg-white rounded-full" />
                                <motion.div animate={{ height: [8, 16, 8] }} transition={{ repeat: Infinity, duration: 0.5, delay: 0.2 }} className="w-1 bg-white rounded-full" />
                              </div>
                            ) : (
                              <Play className="w-5 h-5 fill-current" />
                            )}
                            <span className="font-bold tracking-widest text-xs uppercase">{isPlaying ? 'Narrating Universe' : 'Read Aloud'}</span>
                          </button>
                          
                          <button 
                            onClick={generateStory}
                            className={`p-5 border-2 ${THEME.border} ${THEME.muted} rounded-full hover:border-natural-accent hover:text-natural-accent transition-all bg-white/50 backdrop-blur-sm`}
                            title="Regenerate"
                          >
                            <RefreshCw className="w-5 h-5" />
                          </button>
                          
                          <button 
                            onClick={copyToClipboard}
                            className={`p-5 border-2 ${THEME.border} ${THEME.muted} rounded-full hover:border-natural-accent hover:text-natural-accent transition-all bg-white/50 backdrop-blur-sm`}
                            title="Copy to clipboard"
                          >
                            {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                          </button>
                        </div>
                      </div>

                      {/* Status Footer */}
                      <div className={`mt-20 pt-8 border-t ${THEME.border} flex justify-between items-center`}>
                        <div className="flex items-center gap-3">
                          <div className="w-2 h-2 bg-natural-accent rounded-full animate-pulse shadow-[0_0_8px_rgba(90,90,64,0.5)]"></div>
                          <span className={`text-[10px] font-bold ${THEME.label} uppercase tracking-widest`}>AI Engine: Active</span>
                        </div>
                        <div className={`text-[11px] ${THEME.muted} italic font-medium`}>
                          Story generated • {story.split(' ').length} words
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {error && (
                    <div className="mt-8 p-4 bg-red-50 border border-red-100 rounded-xl text-center">
                      <p className="text-red-600 text-sm font-medium">{error}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}


