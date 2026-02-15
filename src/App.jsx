import React, { useState, useEffect, useRef } from 'react';
import { 
  Music, 
  Image as ImageIcon, 
  Wand2, 
  Copy, 
  Check, 
  Loader2, 
  Key, 
  Upload, 
  RefreshCw,
  Sparkles,
  Disc,
  Mic2,
  ListMusic,
  AlertTriangle,
  Cpu,
  Info,
  ShieldCheck,
  Zap
} from 'lucide-react';

const LAST_FM_API_KEY = "8ec0946d9eb43d926d20ff7f082f958a";
// API KEY DIKOSONGKAN (User Wajib Input Manual)
const KIE_API_KEY_EMBEDDED = "";

// DAFTAR ENDPOINT KIE.AI (Prioritas: Gemini 3 -> 2.5)
const KIE_ENDPOINTS = [
  "https://api.kie.ai/gemini-3-flash/v1/chat/completions",
  "https://api.kie.ai/gemini-3-pro/v1/chat/completions",
  "https://api.kie.ai/gemini-2.5-flash/v1/chat/completions",
  "https://api.kie.ai/gemini-2.5-pro/v1/chat/completions"
];

export default function App() {
  const [activeTab, setActiveTab] = useState('image'); // 'image' or 'suno'
  
  // Mengambil API Key dari Local Storage
  const [apiKey, setApiKey] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('kie_api_key') || '';
    }
    return '';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('kie_api_key', apiKey);
    }
  }, [apiKey]);

  // --- PERBAIKAN CSS (AUTO-INJECT V2) ---
  // Memastikan Tailwind CSS dimuat dengan ID unik agar tidak gagal
  useEffect(() => {
    const scriptId = 'tailwind-cdn-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.src = "https://cdn.tailwindcss.com";
      script.async = true; 
      document.head.appendChild(script);
    }
  }, []);
  
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-purple-500 selection:text-white">
      {/* Header */}
      <header className="bg-slate-800/50 backdrop-blur-md border-b border-slate-700 sticky top-0 z-50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-purple-500 to-blue-500 p-2 rounded-lg shadow-lg shadow-purple-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
              Prompt<span className="text-purple-400">Master</span>
            </h1>
          </div>
          <nav className="flex gap-2">
            <button
              onClick={() => setActiveTab('image')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'image' 
                  ? 'bg-purple-600 text-white shadow-md' 
                  : 'hover:bg-slate-700 text-slate-400'
              }`}
            >
              <ImageIcon className="w-4 h-4" />
              Image to Text
            </button>
            <button
              onClick={() => setActiveTab('suno')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                activeTab === 'suno' 
                  ? 'bg-pink-600 text-white shadow-md' 
                  : 'hover:bg-slate-700 text-slate-400'
              }`}
            >
              <Music className="w-4 h-4" />
              Last.fm to Suno
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* API Key Section */}
        <div className="mb-6 bg-slate-800/50 p-4 rounded-xl border border-slate-700 flex flex-col gap-4 transition-all focus-within:ring-1 focus-within:ring-purple-500/50">
           <div className="flex items-start gap-3 w-full">
             <div className={`p-2 rounded-full hidden md:block ${apiKey ? 'bg-green-900/30' : 'bg-slate-700'}`}>
               <Key className={`w-5 h-5 ${apiKey ? 'text-green-400' : 'text-slate-400'} flex-shrink-0`} />
             </div>
             <div className="flex-1 w-full">
                 <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="Masukkan Kie.ai API Key (Wajib Diisi)"
                    className="w-full bg-transparent border-b border-slate-600 focus:border-purple-500 focus:outline-none text-white placeholder-slate-500 text-sm py-1"
                  />
                  {!apiKey && (
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <Info className="w-3 h-3" /> Masukkan API Key Kie.ai Anda agar aplikasi dapat terhubung ke server.
                    </p>
                  )}
                  {apiKey && (
                     <p className="text-xs text-green-400 mt-1 flex items-center gap-1">
                       <ShieldCheck className="w-3 h-3" /> Kie.ai API Ready. Mode Smart Retry (Gemini 3 {'>'} 2.5) aktif.
                     </p>
                  )}
             </div>
             {apiKey && <Check className="w-5 h-5 text-green-400 hidden md:block" />}
           </div>
        </div>

        {activeTab === 'image' ? (
          <ImagePromptGenerator apiKey={apiKey} /> 
        ) : (
          <SunoPromptGenerator apiKey={apiKey} />
        )}
      </main>
      
      <footer className="text-center py-6 text-slate-600 text-sm">
        <p>Dibuat dengan ❤️ untuk Kreator AI</p>
      </footer>
    </div>
  );
}

// --- Helper: Universal Kie.ai Fetcher ---
async function fetchKieAi(apiKey, messages) {
  let lastError = null;

  for (const url of KIE_ENDPOINTS) {
    try {
      console.log(`Trying endpoint: ${url}`);
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          messages: messages,
          stream: false, // Menggunakan non-stream untuk React UI sederhana
          include_thoughts: true, // Meminta reasoning jika tersedia
          max_tokens: 1500
        })
      });

      if (!response.ok) {
        // Jika 401 (Unauthorized), jangan retry, langsung error karena key salah
        if (response.status === 401 || response.status === 403) {
           throw new Error("API Key Invalid atau Expired.");
        }
        throw new Error(`Status ${response.status}`);
      }

      const data = await response.json();
      
      // VALIDASI ISI KONTEN DI SINI
      // Jika konten kosong, kita anggap gagal agar loop berlanjut ke endpoint berikutnya
      const choice = data.choices?.[0];
      const content = choice?.message?.content;
      const reasoning = choice?.message?.reasoning_content;

      if (!content && !reasoning) {
        throw new Error("Response body is valid JSON but content/reasoning is empty.");
      }

      // Mengambil model name dari URL untuk info
      const modelName = url.split('/')[3] || "Unknown Model";
      return { data, modelName }; // Sukses!

    } catch (err) {
      console.warn(`Gagal di ${url}: ${err.message}`);
      lastError = err;
      
      // Jika errornya karena API Key salah, berhenti mencoba
      if (err.message.includes("API Key Invalid")) throw err; 
      
      // Jika error lain (termasuk konten kosong), lanjut ke endpoint berikutnya
    }
  }
  throw lastError || new Error("Semua endpoint Kie.ai gagal dihubungi atau memberikan respons kosong.");
}

// --- Component: Image Prompt Generator ---
function ImagePromptGenerator({ apiKey }) {
  const [image, setImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [result, setResult] = useState('');
  const [thoughts, setThoughts] = useState('');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    const handlePaste = (e) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            setImage(file);
            setPreviewUrl(URL.createObjectURL(file));
            setResult(''); setThoughts(''); setError('');
          }
          break;
        }
      }
    };
    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, []);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(''); setThoughts(''); setError('');
    }
  };

  const convertToBase64 = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result); // Mengambil full data URI
      reader.onerror = (error) => reject(error);
    });
  };

  const generatePrompt = async () => {
    if (!apiKey) {
      setError('Masukkan Kie.ai API Key terlebih dahulu.');
      return;
    }
    if (!image) {
      setError('Harap upload gambar terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError('');
    setResult('');
    setThoughts('');
    setStatusText('Menghubungkan ke Kie.ai...');

    try {
      const base64Image = await convertToBase64(image);
      
      const messages = [
        {
          role: "user",
          content: [
            { type: "text", text: "Describe this image in high detail suitable for an AI image generator prompt (Stable Diffusion/Midjourney). Focus on subject, style, lighting, color palette, and mood. Provide the output as a single descriptive paragraph." },
            { type: "image_url", image_url: { url: base64Image } }
          ]
        }
      ];

      const { data, modelName } = await fetchKieAi(apiKey, messages);

      const choice = data.choices?.[0];
      const content = choice?.message?.content;
      const reasoning = choice?.message?.reasoning_content || null;

      setResult(content || "No final content, check reasoning.");
      if (reasoning) setThoughts(reasoning);
      setStatusText(`Berhasil (${modelName})`);

    } catch (err) {
      setError(err.message);
      setStatusText('Gagal');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl">
        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
          <ImageIcon className="text-purple-400" /> 
          Generator Prompt Gambar
        </h2>

        <div 
          className="border-2 border-dashed border-slate-600 hover:border-purple-500 rounded-xl p-8 text-center cursor-pointer transition-colors bg-slate-900/50 relative"
          onClick={() => fileInputRef.current?.click()}
        >
          {previewUrl ? (
            <div className="relative inline-block group">
              <img src={previewUrl} alt="Preview" className="max-h-64 rounded-lg shadow-lg mx-auto" />
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity rounded-lg">
                <span className="text-white font-medium flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" /> Ganti Gambar
                </span>
              </div>
            </div>
          ) : (
            <div className="py-8">
              <Upload className="w-12 h-12 text-slate-500 mx-auto mb-4" />
              <p className="text-slate-300 font-medium">Klik untuk upload atau <span className="text-purple-400 font-bold">Paste (Ctrl+V)</span></p>
              <p className="text-slate-500 text-sm mt-1">JPG, PNG, WEBP (Max 5MB)</p>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        <button
          onClick={generatePrompt}
          disabled={loading || !image}
          className="w-full mt-6 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-900/20"
        >
          {loading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> {statusText || 'Processing...'}</>
          ) : (
            <><Wand2 className="w-5 h-5" /> Generate Prompt</>
          )}
        </button>

        {error && (
          <div className="mt-4 p-4 bg-red-900/20 border border-red-800 text-red-300 rounded-lg text-sm flex items-start gap-2">
            <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="break-all">{error}</div>
          </div>
        )}
      </div>

      {result && <ResultCard title={`Prompt Hasil Analisis (${statusText})`} content={result} thoughts={thoughts} />}
    </div>
  );
}

// --- Component: Suno Prompt Generator ---
function SunoPromptGenerator({ apiKey }) {
  const [artist, setArtist] = useState('');
  const [track, setTrack] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusText, setStatusText] = useState('');
  const [sunoPrompt, setSunoPrompt] = useState('');
  const [thoughts, setThoughts] = useState('');
  const [trackInfo, setTrackInfo] = useState(null);
  const [error, setError] = useState('');

  const fetchTrackData = async () => {
    if (!artist || !track) {
      setError('Harap masukkan nama Artis dan Judul Lagu.');
      return;
    }
    
    setLoading(true);
    setError('');
    setSunoPrompt('');
    setThoughts('');
    setTrackInfo(null);
    setStatusText('');

    try {
      const lastFmRes = await fetch(
        `https://ws.audioscrobbler.com/2.0/?method=track.getInfo&api_key=${LAST_FM_API_KEY}&artist=${encodeURIComponent(artist)}&track=${encodeURIComponent(track)}&format=json`
      );
      const data = await lastFmRes.json();
      
      if (data.error) throw new Error(data.message);
      if (!data.track) throw new Error("Lagu tidak ditemukan di database Last.fm.");

      const trackData = data.track;
      const tags = trackData.toptags?.tag?.map(t => t.name) || [];
      const genreString = tags.length > 0 ? tags.slice(0, 5).join(', ') : 'Pop, Rock';

      setTrackInfo({
        artist: trackData.artist.name,
        track: trackData.name,
        image: trackData.album?.image?.[2]['#text'] || '',
        tags: genreString
      });

      if (apiKey) {
        setStatusText('Menghubungkan ke Kie.ai...');
        const promptText = `
          Analyze the song "${trackData.name}" by "${trackData.artist.name}".
          Context from Last.fm Tags: ${genreString}.
          
          Generate a structured music production prompt exactly in this format:
          Genre: [Specific Genre]
          BPM: [Estimated BPM]
          Mood: [3-4 adjectives]
          Instruments: [Key instruments used]
          Vocals: [Vocal style/type]
          Production: [Mix characteristics, fx, etc]
          Chords: [Key or Chord progression style]
          Structure: [Typical song structure]
          
          Do not include any conversational text, just the fields.
        `;

        const messages = [{ role: "user", content: promptText }];
        const { data, modelName } = await fetchKieAi(apiKey, messages);

        const choice = data.choices?.[0];
        const content = choice?.message?.content;
        const reasoning = choice?.message?.reasoning_content || null;

        setSunoPrompt(content || "No final content, check reasoning.");
        if (reasoning) setThoughts(reasoning);
        setStatusText(`Berhasil (${modelName})`);

      } else {
        throw new Error("Kie.ai API Key Missing");
      }

    } catch (err) {
      console.warn("Fallback to template:", err.message);
      const genreFallback = trackInfo ? trackInfo.tags : 'Pop';
      const fallbackPrompt = `Genre: ${genreFallback}
BPM: [Unknown]
Mood: Energetic (Based on tags)
Instruments: Drums, Bass, Lead 
Vocals: Male/Female vocals
Structure: Verse 1, Chorus, Verse 2, Chorus, Bridge, Chorus, Outro

(AI Analysis Failed: ${err.message}. Showing Template.)`;
      setSunoPrompt(fallbackPrompt);
      if (!trackInfo) setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl relative overflow-hidden">
        <div className="absolute -top-20 -right-20 w-64 h-64 bg-pink-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <h2 className="text-2xl font-bold mb-4 flex items-center gap-2 relative z-10">
          <Disc className="text-pink-400" /> 
          Analisis Lagu (Last.fm + Kie.ai)
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 relative z-10">
          <div>
            <label className="block text-sm text-slate-400 mb-2 flex items-center gap-2">
              <Mic2 className="w-4 h-4" /> Nama Artis
            </label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              placeholder="Contoh: Linkin Park"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-pink-500 outline-none transition-all text-white"
            />
          </div>
          <div>
            <label className="block text-sm text-slate-400 mb-2 flex items-center gap-2">
              <ListMusic className="w-4 h-4" /> Judul Lagu
            </label>
            <input
              type="text"
              value={track}
              onChange={(e) => setTrack(e.target.value)}
              placeholder="Contoh: Numb"
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 focus:ring-2 focus:ring-pink-500 outline-none transition-all text-white"
              onKeyDown={(e) => e.key === 'Enter' && fetchTrackData()}
            />
          </div>
        </div>

        <button
          onClick={fetchTrackData}
          disabled={loading || !artist || !track}
          className="w-full bg-pink-600 hover:bg-pink-700 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg shadow-pink-900/20 relative z-10"
        >
          {loading ? (
            <><Loader2 className="w-5 h-5 animate-spin" /> {statusText || 'Mengambil Data...'}</>
          ) : (
            <><Wand2 className="w-5 h-5" /> Generate Struktur Suno</>
          )}
        </button>

        {error && (
          <div className="mt-4 p-4 bg-red-900/20 border border-red-800 text-red-300 rounded-lg text-sm relative z-10 flex items-start gap-2">
             <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
             <div className="break-all">{error}</div>
          </div>
        )}

        {trackInfo && (
          <div className="mt-6 p-4 bg-slate-900/60 rounded-lg border border-slate-700 flex items-center gap-4 relative z-10">
            {trackInfo.image ? (
              <img src={trackInfo.image} alt="Album Art" className="w-16 h-16 rounded-md shadow-md" />
            ) : (
              <div className="w-16 h-16 bg-slate-800 rounded-md flex items-center justify-center">
                <Music className="text-slate-600" />
              </div>
            )}
            <div>
              <h3 className="font-bold text-white leading-tight">{trackInfo.track}</h3>
              <p className="text-slate-400 text-sm mb-1">{trackInfo.artist}</p>
              <div className="flex flex-wrap gap-1">
                {trackInfo.tags.split(', ').map((tag, i) => (
                  <span key={i} className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-700 text-slate-300">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {sunoPrompt && (
        <ResultCard 
          title="Struktur Prompt (Kie.ai)" 
          content={sunoPrompt} 
          thoughts={thoughts}
          subtitle={statusText}
          isAi={true}
        />
      )}
    </div>
  );
}

function ResultCard({ title, content, subtitle, thoughts, isAi }) {
  const [copied, setCopied] = useState(false);
  const [showThoughts, setShowThoughts] = useState(false);

  const handleCopy = () => {
    const textArea = document.createElement("textarea");
    textArea.value = content;
    textArea.style.position = "fixed";
    textArea.style.left = "-9999px";
    textArea.style.top = "0";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    try {
      const successful = document.execCommand('copy');
      if (successful) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch (err) {
      console.error('Error copying:', err);
    } finally {
      document.body.removeChild(textArea);
    }
  };

  return (
    <div className={`rounded-xl border shadow-xl overflow-hidden animate-slide-up ${isAi ? 'border-purple-500/30 bg-slate-800' : 'border-slate-700 bg-slate-800'}`}>
      <div className="px-6 py-4 bg-slate-900/50 border-b border-slate-700 flex justify-between items-center">
        <div>
          <h3 className="font-bold text-white flex items-center gap-2">
            {title}
            {isAi && <Sparkles className="w-4 h-4 text-purple-400" />}
          </h3>
          {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
        </div>
        <div className="flex gap-2">
          {thoughts && (
            <button
              onClick={() => setShowThoughts(!showThoughts)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                showThoughts
                  ? 'bg-blue-600 text-white' 
                  : 'bg-slate-700 hover:bg-slate-600 text-blue-300'
              }`}
            >
              <Cpu className="w-3 h-3" />
              {showThoughts ? 'Hide Thoughts' : 'Show Thoughts'}
            </button>
          )}
          <button
            onClick={handleCopy}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
              copied 
                ? 'bg-green-600 text-white' 
                : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
            }`}
          >
            {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Disalin!' : 'Copy'}
          </button>
        </div>
      </div>
      
      {/* Thoughts Section */}
      {showThoughts && thoughts && (
        <div className="bg-slate-900/80 p-4 border-b border-slate-700 animate-fade-in">
          <p className="text-xs uppercase font-bold text-blue-400 mb-2 flex items-center gap-1">
            <Cpu className="w-3 h-3" /> AI Reasoning Process:
          </p>
          <p className="text-slate-400 text-xs font-mono whitespace-pre-wrap leading-relaxed">
            {thoughts}
          </p>
        </div>
      )}

      <div className="p-6 bg-slate-800">
        <textarea
          readOnly
          value={content}
          className="w-full h-64 bg-slate-900 text-slate-200 p-4 rounded-lg border border-slate-700 focus:outline-none resize-none font-mono text-sm leading-relaxed"
        />
      </div>
    </div>
  );
}