import React, { useState, useMemo, useEffect } from 'react';
import { useQuery } from '../hooks/useQuery';
import { toast } from './ui/Toaster';
import axios from 'axios';
import { jsPDF } from 'jspdf';
import { Document, Packer, Paragraph, TextRun } from 'docx';
import {
  History as HistoryIcon,
  Search,
  FileText,
  Calendar,
  Trash2,
  Copy,
  Download,
  X,
  Loader,
  AlertCircle
} from 'lucide-react';

// Define the shape of a single history item from the API
interface HistoryItem {
  id: number;
  fileName: string;
  extractedText: string;
  createdAt: string;
  wordCount: number;
}

// Helper function to format dates
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric', month: 'long', day: 'numeric'
  });
};

// Component for the details modal
const DetailsModal: React.FC<{
  item: HistoryItem;
  onClose: () => void;
}> = ({ item, onClose }) => {

  const copyToClipboard = () => {
    navigator.clipboard.writeText(item.extractedText);
    toast.success("Text copied to clipboard!");
  };

  const downloadText = async (format: 'txt' | 'pdf' | 'docx') => {
    const filename = item.fileName.split('.')[0] || `extraction-${item.id}`;

    if (format === 'txt') {
      const blob = new Blob([item.extractedText], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'pdf') {
      const doc = new jsPDF();
      doc.setFont("Helvetica");
      const lines = doc.splitTextToSize(item.extractedText, 180);
      doc.text(lines, 10, 10);
      doc.save(`${filename}.pdf`);
    } else if (format === 'docx') {
      const doc = new Document({
        sections: [{
          children: item.extractedText.split('\n').map(p => new Paragraph({ children: [new TextRun(p)] })),
        }],
      });
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      a.href = url;
      a.download = `${filename}.docx`;
      a.click();
      URL.revokeObjectURL(url);
    }
    toast.info(`Downloading as .${format}`);
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-2xl w-full border border-gray-200 dark:border-gray-700 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white truncate pr-4">{item.fileName}</h2>
          <button onClick={onClose} aria-label="Close modal" className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
            <X size={20} />
          </button>
        </div>

        {/* This container makes the dynamic text data responsive.
            - `max-h-80`: Prevents the modal from becoming too tall on any screen.
            - `overflow-y-auto`: Adds a scrollbar if the content is longer than the max-height. */}
        <div className="bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg max-h-80 overflow-y-auto mb-4">
          {/* `whitespace-pre-wrap` ensures the fetched text wraps correctly and preserves line breaks, making it readable on any device. */}
          <p className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{item.extractedText}</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <button onClick={copyToClipboard} aria-label="Copy text" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"><Copy size={18} /></button>
              <Download size={18} />
              <button onClick={() => downloadText('txt')} className="hover:underline">TXT</button>
              <button onClick={() => downloadText('pdf')} className="hover:underline">PDF</button>
              <button onClick={() => downloadText('docx')} className="hover:underline">DOCX</button>
            </div>
            <button onClick={onClose} className="px-4 py-2 bg-blue-600 text-white rounded-lg">Close</button>
        </div>
      </div>
    </div>
  );
};

const History: React.FC = () => {
  const { data: initialData, loading, error } = useQuery<HistoryItem[]>('/api/history');
  const [historyData, setHistoryData] = useState<HistoryItem[] | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);

  useEffect(() => {
    setHistoryData(initialData);
  }, [initialData]);

  const filteredHistory = useMemo(() => {
    if (!historyData) return [];
    return historyData.filter(item =>
      item.extractedText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.fileName.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [historyData, searchTerm]);

  const handleDelete = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this history item? This action cannot be undone.")) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`http://localhost:5000/api/history/${id}`, {
        headers: { 'x-auth-token': token }
      });

      setHistoryData((prevData: HistoryItem[] | null) => prevData ? prevData.filter((item: HistoryItem) => item.id !== id) : null);
      toast.success("History item deleted successfully.");
    } catch (err: any) {
      toast.error("Deletion Failed", err.response?.data?.msg || "Could not delete the item.");
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><Loader className="animate-spin text-blue-500" size={48} /></div>;
  }

  if (error) {
    return <div className="text-center py-12 text-red-500"><AlertCircle className="mx-auto mb-2" size={48} />{error}</div>;
  }

  return (
    <>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 flex items-center justify-center gap-3">
            <HistoryIcon size={32} />
            Extraction History
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Review and manage your past text extractions.
          </p>
        </div>

        <div className="relative max-w-lg mx-auto mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by filename or content..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full p-3 pl-12 border border-gray-300 dark:border-gray-600 rounded-full bg-white dark:bg-gray-700"
          />
        </div>

        {filteredHistory.length > 0 ? (
          <div className="space-y-4">
            {filteredHistory.map(item => (
              <div key={item.id} className="bg-white dark:bg-gray-800 rounded-2xl p-4 border dark:border-gray-700 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1 min-w-0">
                  <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded-lg">
                    <FileText className="text-gray-500 dark:text-gray-400" size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* The `truncate` class makes the dynamic file name responsive. */}
                    <p className="font-bold truncate" title={item.fileName}>{item.fileName}</p>
                    {/* The `truncate` class also makes the text snippet responsive. */}
                    <p className="text-sm text-gray-500 dark:text-gray-400 italic truncate">"{item.extractedText.substring(0, 60)}..."</p>
                    {/* This metadata is short and adapts well within the responsive flex layout. */}
                    <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                      <span className="flex items-center gap-1"><Calendar size={12} /> {formatDate(item.createdAt)}</span>
                      <span className="flex items-center gap-1"><FileText size={12} /> {item.wordCount} words</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button onClick={() => setSelectedItem(item)} className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm font-medium hover:bg-blue-200 dark:hover:bg-blue-900/50">View</button>
                  <button onClick={() => handleDelete(item.id)} aria-label={`Delete item ${item.fileName}`} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg"><Trash2 size={18} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center bg-white dark:bg-gray-800 rounded-2xl p-12 border dark:border-gray-700">
            <HistoryIcon size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold mb-2">No History Found</h3>
            <p className="text-gray-500">
              {historyData && historyData.length > 0 ? "No results match your search term." : "You haven't extracted any text yet."}
            </p>
          </div>
        )}
      </div>

      {selectedItem && <DetailsModal item={selectedItem} onClose={() => setSelectedItem(null)} />}
    </>
  );
};

export default History;