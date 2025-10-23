// --- START OF FILE frontend/src/components/TextExtraction.tsx ---

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FileText, Copy, Download, Edit3, Volume2, VolumeX, Globe, 
  BarChart3, Search
} from 'lucide-react';
import { toast } from './ui/Toaster';
import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';

interface TextExtractionProps {
  image: File | null;
  imagePreview: string;
  extractedText: string;
  isProcessing: boolean;
}

const HighlightedContent: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight.trim()) {
    return <>{text}</>;
  }
  const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-yellow-200 dark:bg-yellow-800 rounded">
            {part}
          </mark>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
};

export const TextExtraction: React.FC<TextExtractionProps> = ({
  image,
  imagePreview,
  extractedText,
  isProcessing,
}) => {
  const [editableText, setEditableText] = useState(extractedText);
  const [selectedLanguage, setSelectedLanguage] = useState('en');
  const [translatedText, setTranslatedText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [wordCount, setWordCount] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const languages = [
    { code: 'en', name: 'English' }, { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' }, { code: 'de', name: 'German' },
    { code: 'it', name: 'Italian' }, { code: 'pt', name: 'Portuguese' },
    { code: 'ru', name: 'Russian' }, { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' }, { code: 'zh-CN', name: 'Chinese (Simplified)' },
  ];

  useEffect(() => {
    setEditableText(extractedText);
    updateTextStats(extractedText);
  }, [extractedText]);

  const updateTextStats = (text: string) => {
    setWordCount(text.trim().split(/\s+/).filter(Boolean).length);
    setCharCount(text.length);
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(editableText);
      toast.success("Copied to clipboard!");
    } catch (err) {
      toast.error("Copy failed", "Could not copy text to clipboard.");
    }
  };

  const downloadText = async (format: 'txt' | 'docx' | 'pdf') => {
    const filename = `extracted-text-${Date.now()}`;
    
    if (format === 'txt') {
        const blob = new Blob([editableText], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.txt`;
        a.click();
        URL.revokeObjectURL(url);
        toast.info('Downloading as .txt');
    } else if (format === 'pdf') {
        const doc = new jsPDF();
        // Add a font that supports a wide range of characters
        doc.setFont("Helvetica");
        const lines = doc.splitTextToSize(editableText, 180);
        doc.text(lines, 10, 10);
        doc.save(`${filename}.pdf`);
        toast.info('Downloading as .pdf');
    } else if (format === 'docx') {
        const paragraphs = editableText.split('\n').map(line => new Paragraph({ children: [new TextRun(line)] }));
        const doc = new Document({ sections: [{ children: paragraphs }] });

        const blob = await Packer.toBlob(doc);
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.docx`;
        a.click();
        URL.revokeObjectURL(url);
        toast.info('Downloading as .docx');
    }
  };

  const translateText = async () => {
    if (!editableText) {
      toast.warning("Nothing to translate", "The text box is empty.");
      return;
    }
    setIsTranslating(true);
    setTranslatedText(''); // Clear previous translation
    toast.info("Translating text...");
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/translate', 
        {
          text: editableText,
          targetLang: selectedLanguage,
        },
        {
          headers: { 'x-auth-token': token },
        }
      );
      setTranslatedText(response.data.translatedText);
      toast.success("Translation complete!");
    } catch (error) {
      console.error("Translation API error:", error);
      toast.error("Translation Failed", "Could not translate the text.");
    } finally {
      setIsTranslating(false);
    }
  };

  const toggleTextToSpeech = () => {
    if (isPlaying) {
      speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(editableText);
        utterance.onend = () => setIsPlaying(false);
        utterance.onerror = () => {
          toast.error("Playback Error", "Could not read the text aloud.");
          setIsPlaying(false);
        }
        speechSynthesis.speak(utterance);
        setIsPlaying(true);
      } else {
        toast.error("Not Supported", "Text-to-speech is not supported in your browser.");
      }
    }
  };
  
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Image & Utilities */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4">Source File</h2>
            <div className="relative">
              {image?.type.startsWith('image/') ? (
                <img src={imagePreview} alt="Source" className="w-full h-64 object-contain bg-gray-50 dark:bg-gray-700 rounded-lg"/>
              ) : (
                <div className="w-full h-64 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-700 rounded-lg text-center p-4">
                  <FileText size={48} className="text-gray-400 mb-4" />
                  <p className="font-semibold break-all">{image?.name}</p>
                  <p className="text-sm text-gray-500">PDF File</p>
                </div>
              )}

              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg">
                  <div className="text-center text-white">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                    <p className="text-lg font-medium">Processing File...</p>
                    <p className="text-sm opacity-75">Extracting text with AI OCR</p>
                  </div>
                </div>
              )}
            </div>
            
            {extractedText && !isProcessing && (
              <div className="mt-4 text-sm text-gray-600 dark:text-gray-400 flex justify-between">
                <span>{wordCount} words</span>
                <span>{charCount} characters</span>
              </div>
            )}
          </div>

          {extractedText && !isProcessing && (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border dark:border-gray-700">
              <h3 className="text-lg font-semibold mb-4">Text Utilities</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Translate to:</label>
                  <div className="flex gap-2">
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className="flex-1 p-2 border dark:border-gray-600 rounded-lg bg-transparent"
                    >
                      {languages.map(lang => <option key={lang.code} value={lang.code}>{lang.name}</option>)}
                    </select>
                    <button 
                      onClick={translateText} 
                      disabled={isTranslating}
                      className="px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
                    >
                      {isTranslating ? 
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 
                        <Globe size={16} />
                      }
                    </button>
                  </div>
                </div>
                <button onClick={toggleTextToSpeech} className="w-full flex items-center justify-center space-x-2 p-3 border dark:border-gray-600 rounded-lg">
                  {isPlaying ? <VolumeX size={20} /> : <Volume2 size={20} />}
                  <span>{isPlaying ? 'Stop Reading' : 'Read Aloud'}</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Extracted Text */}
        <div className="space-y-6">
          {extractedText && !isProcessing ? (
            <>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search in extracted text..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border dark:border-gray-600 rounded-lg bg-transparent"
                />
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b dark:border-gray-700">
                  <h3 className="text-lg font-semibold flex items-center"><Edit3 className="mr-2" size={20} /> Extracted Text</h3>
                  <button onClick={copyToClipboard} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700" title="Copy to clipboard"><Copy size={18} /></button>
                </div>
                
                <textarea
                  value={editableText}
                  onChange={(e) => {
                      setEditableText(e.target.value);
                      updateTextStats(e.target.value);
                  }}
                  className="w-full h-64 p-4 bg-transparent text-gray-900 dark:text-white whitespace-pre-wrap resize-none border-0 focus:ring-0"
                  spellCheck="false"
                >
                </textarea>

                <div className="p-4 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-700/50">
                  <div className="flex flex-wrap gap-3">
                    <button onClick={() => downloadText('txt')} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"><Download size={16} /><span>TXT</span></button>
                    <button onClick={() => downloadText('docx')} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"><Download size={16} /><span>DOCX</span></button>
                    <button onClick={() => downloadText('pdf')} className="flex items-center gap-2 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm"><Download size={16} /><span>PDF</span></button>
                  </div>
                </div>
              </div>

              {translatedText && (
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border dark:border-gray-700">
                  <h3 className="text-lg font-semibold mb-4">Translated Text ({languages.find(l => l.code === selectedLanguage)?.name})</h3>
                  <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg whitespace-pre-wrap">
                    {translatedText}
                  </div>
                </div>
              )}
            </>
          ) : (
             <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-12 text-center h-full flex flex-col justify-center">
              <FileText size={48} className="mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">
                {isProcessing ? "Processing your file..." : "Your extracted text will appear here."}
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                The results will be ready shortly.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};