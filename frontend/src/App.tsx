// --- START OF FILE frontend/src/App.tsx ---

import React, { useState } from 'react';
import axios from 'axios';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { ImageUpload } from './components/ImageUpload';
import { TextExtraction } from './components/TextExtraction';
import { Dashboard } from './components/Dashboard';
import { Settings } from './components/Settings';
import History from './components/History'; // <-- THIS LINE IS THE FIX
import { Analytics } from './components/Analytics';
import { BatchProcessing } from './components/BatchProcessing';
import { ApiAccess } from './components/ApiAccess';
import { HelpCenter } from './components/HelpCenter';
import { ThemeProvider } from './contexts/ThemeContext';
import { AuthProvider } from './contexts/AuthContext';
import { Toaster, toast } from './components/ui/Toaster';
import { PrivacyPolicy } from './components/PrivacyPolicy';
import { TermsOfService } from './components/TermsOfService';

// This type defines all the possible "pages" or views in the application.
export type AppView =
  | 'home'
  | 'upload'
  | 'extraction'
  | 'dashboard'
  | 'history'
  | 'analytics'
  | 'settings'
  | 'batch'
  | 'api'
  | 'help'
  | 'privacy'
  | 'terms';

function App() {
  // State management for the entire application
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [extractedText, setExtractedText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState(false);

  /**
   * This is the core function that handles the OCR process.
   * It's passed as a prop to the ImageUpload component.
   * @param file The image or PDF file selected by the user.
   */
  const handleImageUpload = async (file: File) => {
    setUploadedImage(file);

    // Create a URL for the image preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    // Switch to the extraction view and reset state
    setCurrentView('extraction');
    setExtractedText(''); // Clear any previous text
    setIsProcessing(true); // Show the loading spinner

    // Use FormData to prepare the file for sending
    const formData = new FormData();
    formData.append('image', file);

    try {
      // Get the authentication token from local storage
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication Error', 'You must be logged in to extract text.');
        setIsProcessing(false);
        setCurrentView('home'); // Redirect to home if not logged in
        return;
      }

      // --- THE MAIN API CALL ---
      // Send the file to the backend's /api/extract endpoint
      const response = await axios.post('http://localhost:5000/api/extract', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'x-auth-token': token, // Include the auth token for the protected route
        },
      });

      // On success, update the state with the extracted text from the backend
      setExtractedText(response.data.extractedText);
      toast.success('Extraction Successful!');

    } catch (error: any) {
      console.error('Extraction failed:', error);
      const errorMsg = error.response?.data?.msg || 'An error occurred during extraction.';
      toast.error('Extraction Failed', errorMsg);
      setCurrentView('upload'); // Go back to the upload screen on failure
    } finally {
      setIsProcessing(false); // Stop the loading spinner
    }
  };

  // This function acts as a simple router, rendering the correct component
  // based on the currentView state.
  const renderCurrentView = () => {
    switch (currentView) {
      case 'home':
        return <Hero onGetStarted={() => setCurrentView('upload')} />;
      case 'upload':
        return <ImageUpload onImageUpload={handleImageUpload} />;
      case 'extraction':
        return (
          <TextExtraction
            image={uploadedImage}
            imagePreview={imagePreview}
            extractedText={extractedText}
            isProcessing={isProcessing}
          />
        );
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentView} />;
      case 'history':
        return <History />;
      case 'analytics':
        return <Analytics />;
      case 'settings':
        return <Settings />;
      case 'batch':
        return <BatchProcessing onNavigate={setCurrentView} />;
      case 'api':
        return <ApiAccess />;
      case 'help':
        return <HelpCenter />;
      case 'privacy':
        return <PrivacyPolicy />;
      case 'terms':
        return <TermsOfService />;
      default:
        // Fallback to the home page
        return <Hero onGetStarted={() => setCurrentView('upload')} />;
    }
  };

  // The main layout of the application
  return (
    <ThemeProvider>
      <AuthProvider>
        <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
          <Header currentView={currentView} onNavigate={setCurrentView} />
          <main className="flex-grow relative">
            {renderCurrentView()}
          </main>
          <Footer onNavigate={setCurrentView} />
          <Toaster />
        </div>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;