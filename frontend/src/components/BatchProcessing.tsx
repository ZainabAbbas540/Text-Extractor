import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, File as FileIcon, CheckCircle, XCircle, Loader, Download, Trash2 } from 'lucide-react';
import JSZip from 'jszip';
import { toast } from './ui/Toaster';
import axios from 'axios';

type FileStatus = 'pending' | 'processing' | 'completed' | 'failed';

interface ProcessedFile {
    file: File;
    status: FileStatus;
    extractedText?: string;
    error?: string;
}

export const BatchProcessing: React.FC<{onNavigate: (view: any) => void}> = ({onNavigate}) => {
    const [files, setFiles] = useState<ProcessedFile[]>([]);
    const [isProcessing, setIsProcessing] = useState(false);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        const newFiles: ProcessedFile[] = acceptedFiles.map(file => ({ file, status: 'pending' }));
        setFiles(prev => [...prev, ...newFiles]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept: { 'image/*': [] } });

    const processFiles = async () => {
        const pendingFiles = files.filter(f => f.status === 'pending');
        
        if (pendingFiles.length === 0) {
            toast.info("No pending files to process.");
            return;
        }

        const token = localStorage.getItem('token');
        if (!token) {
            toast.error('Authentication Error', 'You must be logged in to process files.');
            return;
        }

        setIsProcessing(true);
        toast.info(`Starting batch processing for ${pendingFiles.length} files...`);

        setFiles(prev => prev.map(f => f.status === 'pending' ? { ...f, status: 'processing' } : f));
        
        const formData = new FormData();
        pendingFiles.forEach(pf => {
            // The backend expects the field name to be 'images'
            formData.append('images', pf.file);
        });

        try {
            const response = await axios.post('http://localhost:5000/api/extract/batch', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'x-auth-token': token,
                },
            });

            const results: { originalName: string; extractedText?: string; error?: string; success: boolean }[] = response.data;
            
            setFiles(prevFiles => {
                const updatedFiles = [...prevFiles];
                results.forEach(result => {
                    const fileIndex = updatedFiles.findIndex(f => f.file.name === result.originalName && f.status === 'processing');
                    if (fileIndex !== -1) {
                        if (result.success) {
                            updatedFiles[fileIndex].status = 'completed';
                            updatedFiles[fileIndex].extractedText = result.extractedText;
                        } else {
                            updatedFiles[fileIndex].status = 'failed';
                            updatedFiles[fileIndex].error = result.error;
                        }
                    }
                });
                return updatedFiles;
            });

            toast.success("Batch processing complete!");

        } catch (error: any) {
            const errorMsg = error.response?.data?.msg || "An unexpected error occurred.";
            toast.error("Batch Processing Failed", errorMsg);
            
            setFiles(prev => prev.map(f => f.status === 'processing' ? { ...f, status: 'failed', error: 'Request failed' } : f));
        } finally {
            setIsProcessing(false);
        }
    };

    const downloadAll = async () => {
        const zip = new JSZip();
        const completedFiles = files.filter(f => f.status === 'completed');

        if (completedFiles.length === 0) {
            toast.warning("No completed files to download.");
            return;
        }

        completedFiles.forEach(f => {
            const filename = f.file.name.substring(0, f.file.name.lastIndexOf('.'));
            zip.file(`${filename}.txt`, f.extractedText || "");
        });

        const blob = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'extracted_texts.zip';
        link.click();
        URL.revokeObjectURL(link.href);
        toast.info("Downloading all completed files as a ZIP.");
    };

    const removeFile = (index: number) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const getStatusIcon = (status: FileStatus) => {
        switch(status) {
            case 'completed': return <CheckCircle className="text-green-500" />;
            case 'failed': return <XCircle className="text-red-500" />;
            case 'processing': return <Loader className="animate-spin text-blue-500" />;
            default: return <FileIcon className="text-gray-400" />;
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-3xl font-bold text-center mb-4">Batch Image Processing</h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 text-center mb-8">Upload multiple images to extract text from all of them at once.</p>

            <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer mb-8 transition-colors ${isDragActive ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-300 dark:border-gray-600'}`}>
                <input {...getInputProps()} />
                <Upload size={48} className="mx-auto text-gray-400 mb-4" />
                <p>Drag & drop some files here, or click to select files</p>
                <p className="text-sm text-gray-500 mt-2">Max 10 files per batch</p>
            </div>

            <div className="flex justify-center gap-4 mb-8">
                <button 
                    onClick={processFiles} 
                    disabled={isProcessing}
                    className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {isProcessing && <Loader size={18} className="animate-spin" />}
                    Process All Pending
                </button>
                <button 
                    onClick={downloadAll} 
                    disabled={isProcessing}
                    className="px-6 py-3 bg-green-600 text-white rounded-lg font-semibold disabled:bg-gray-400"
                >
                    Download All Completed
                </button>
            </div>
            
            <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 p-6">
                <h2 className="text-xl font-semibold mb-4">File Queue ({files.length})</h2>
                <div className="space-y-3">
                    {files.map((f, i) => (
                        <div key={i} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <div className="flex items-center gap-3">
                                {getStatusIcon(f.status)}
                                <div className='flex flex-col'>
                                  <span className="font-medium">{f.file.name}</span>
                                  <span className="text-sm text-gray-500">
                                      ({(f.file.size / 1024).toFixed(1)} KB)
                                      {f.status === 'failed' && f.error && <span className="text-red-500 ml-2">- {f.error}</span>}
                                  </span>
                                </div>
                            </div>
                            <button onClick={() => removeFile(i)} disabled={isProcessing} className="disabled:opacity-50">
                                <Trash2 size={18} className="text-red-500" />
                            </button>
                        </div>
                    ))}
                    {files.length === 0 && <p className="text-center text-gray-500 py-4">No files uploaded yet.</p>}
                </div>
            </div>
        </div>
    );
};