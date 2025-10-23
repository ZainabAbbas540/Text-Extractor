// --- START OF FILE frontend/src/components/ImageUpload.tsx ---

import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Upload, Camera, FileText, X } from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import { toast } from './ui/Toaster';

interface ImageUploadProps {
  onImageUpload: (file: File) => void;
}

// A type for the files we manage in state
interface PreviewableFile {
  file: File;
  previewUrl: string; // This will be an object URL for images, or empty for non-images
}

export const ImageUpload: React.FC<ImageUploadProps> = ({ onImageUpload }) => {
  const [isWebcamActive, setIsWebcamActive] = useState(false);
  const [webcamStream, setWebcamStream] = useState<MediaStream | null>(null);
  const [previewFiles, setPreviewFiles] = useState<PreviewableFile[]>([]);
  const [selectedFileIndex, setSelectedFileIndex] = useState(0);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Clean up object URLs when the component unmounts
  useEffect(() => {
    return () => {
      previewFiles.forEach(pf => {
        if (pf.previewUrl) URL.revokeObjectURL(pf.previewUrl);
      });
    };
  }, [previewFiles]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newFiles: PreviewableFile[] = acceptedFiles.map(file => ({
      file,
      previewUrl: file.type.startsWith('image/') ? URL.createObjectURL(file) : ''
    }));

    setPreviewFiles(prev => [...prev, ...newFiles]);
    
    // If this is the first file, select it automatically
    if (previewFiles.length === 0 && newFiles.length > 0) {
      setSelectedFileIndex(0);
    }
  }, [previewFiles.length]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.gif', '.bmp', '.webp'],
      'application/pdf': ['.pdf']
    },
    onDropRejected: (fileRejections) => {
      fileRejections.forEach(({ file, errors }) => {
        errors.forEach(error => {
          if (error.code === 'file-too-large') {
            toast.error('File Too Large', `${file.name} is larger than 10MB.`);
          }
          if (error.code === 'file-invalid-type') {
            toast.error('Invalid File Type', `${file.name} is not a supported file type.`);
          }
        });
      });
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const startWebcam = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'environment' // Prioritize rear camera on mobile
        } 
      });
      setWebcamStream(stream);
      setIsWebcamActive(true);
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error('Error accessing webcam:', error);
      toast.error("Webcam Error", "Could not access the camera. Please check permissions.");
    }
  };

  const stopWebcam = () => {
    if (webcamStream) {
      webcamStream.getTracks().forEach(track => track.stop());
      setWebcamStream(null);
    }
    setIsWebcamActive(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      const context = canvas.getContext('2d');
      
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], `capture-${Date.now()}.png`, { type: 'image/png' });
            const newFile: PreviewableFile = {
              file,
              previewUrl: URL.createObjectURL(blob)
            };
            
            setPreviewFiles(prev => [...prev, newFile]);
            setSelectedFileIndex(previewFiles.length); // Select the new capture
            stopWebcam(); // Close webcam after capture
            toast.success("Image Captured!");
          }
        }, 'image/png');
      }
    }
  };

  const removeFile = (indexToRemove: number) => {
    const fileToRemove = previewFiles[indexToRemove];
    if (fileToRemove.previewUrl) {
      URL.revokeObjectURL(fileToRemove.previewUrl);
    }

    setPreviewFiles(prev => prev.filter((_, i) => i !== indexToRemove));
    
    // Adjust the selected index if necessary
    if (selectedFileIndex >= indexToRemove && selectedFileIndex > 0) {
      setSelectedFileIndex(prev => prev - 1);
    } else if (previewFiles.length -1 === 0) {
        setSelectedFileIndex(0);
    }
  };

  const processSelectedFile = () => {
    if (previewFiles[selectedFileIndex]) {
      onImageUpload(previewFiles[selectedFileIndex].file);
    } else {
      toast.error("No file selected", "Please upload or capture a file first.");
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-4">
          Upload Your File
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300">
          Choose an image or PDF to extract text from.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Upload Methods */}
        <div className="space-y-6">
          <div
            {...getRootProps()}
            className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
              isDragActive
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
            }`}
          >
            <input {...getInputProps()} />
            <Upload size={48} className="mx-auto mb-4 text-gray-400" />
            <h3 className="text-xl font-semibold mb-2">
              {isDragActive ? 'Drop your files here' : 'Drag & drop files'}
            </h3>
            <p className="text-gray-600 dark:text-gray-300 mb-4">
              or click to browse
            </p>
            <div className="flex flex-wrap justify-center gap-2 text-sm text-gray-500">
              <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">JPG</span>
              <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">PNG</span>
              <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">PDF</span>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border dark:border-gray-700">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <Camera className="mr-2" size={20} />
              Use Webcam
            </h3>
            
            {!isWebcamActive ? (
              <button
                onClick={startWebcam}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium"
              >
                Start Camera
              </button>
            ) : (
              <div className="space-y-4">
                <div className="relative bg-black rounded-lg">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full rounded-lg"
                  />
                  <canvas ref={canvasRef} className="hidden" />
                </div>
                <div className="flex gap-3">
                  <button onClick={captureImage} className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg">Capture</button>
                  <button onClick={stopWebcam} className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-2 rounded-lg">Cancel</button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Preview and Process */}
        <div className="space-y-6">
          {previewFiles.length > 0 ? (
            <>
              <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border dark:border-gray-700">
                <h3 className="text-lg font-semibold mb-4">
                  File Preview
                </h3>
                
                <div className="relative">
                  {previewFiles[selectedFileIndex]?.file.type.startsWith('image/') ? (
                     <img src={previewFiles[selectedFileIndex]?.previewUrl} alt="Preview" className="w-full h-64 object-contain bg-gray-50 dark:bg-gray-700 rounded-lg" />
                  ) : (
                    <div className="w-full h-64 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-700 rounded-lg text-center p-4">
                        <FileText size={48} className="text-gray-400 mb-4" />
                        <p className="font-semibold break-all">{previewFiles[selectedFileIndex]?.file.name}</p>
                        <p className="text-sm text-gray-500">PDF File (No Preview)</p>
                    </div>
                  )}
                  <button onClick={() => removeFile(selectedFileIndex)} className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full">
                    <X size={16} />
                  </button>
                </div>

                {previewFiles.length > 1 && (
                  <div className="flex space-x-2 mt-4 overflow-x-auto pb-2">
                    {previewFiles.map((pf, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedFileIndex(index)}
                        className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                          selectedFileIndex === index ? 'border-blue-500' : 'border-transparent'
                        }`}
                      >
                         {pf.file.type.startsWith('image/') ? (
                            <img src={pf.previewUrl} alt={`Thumb ${index}`} className="w-full h-full object-cover" />
                         ) : (
                            <div className="w-full h-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center">
                                <FileText size={24} className="text-gray-500" />
                            </div>
                         )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button
                onClick={processSelectedFile}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-xl text-lg font-semibold"
              >
                Extract Text from File
              </button>
            </>
          ) : (
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-2xl p-12 text-center h-full flex flex-col justify-center">
              <Camera size={48} className="mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">
                No files selected
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Upload, drop, or capture a file to get started
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};