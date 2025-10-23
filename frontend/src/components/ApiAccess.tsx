import React, { useState } from 'react';
import { Code, Key, Copy, RefreshCw } from 'lucide-react';
import { toast } from './ui/Toaster';

export const ApiAccess: React.FC = () => {
    const [apiKey, setApiKey] = useState('**********' + Math.random().toString(36).substring(2, 15));

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        toast.success("Copied to clipboard!");
    };

    const generateNewKey = () => {
        setApiKey('**********' + Math.random().toString(36).substring(2, 15));
        toast.info("New API key generated!");
    };
    
    const codeSnippet = `fetch('https://api.textextract.com/v1/extract', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ${apiKey}',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    image_url: 'YOUR_IMAGE_URL'
  })
})
.then(response => response.json())
.then(data => console.log(data));`;

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-3xl font-bold mb-4">API Access</h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">Integrate TextExtract into your own applications with our powerful API.</p>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 p-6 mb-8">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Key /> Your API Key</h2>
                <div className="flex items-center gap-4 p-3 bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <code className="flex-1 text-gray-700 dark:text-gray-300">{apiKey}</code>
                    <button onClick={() => copyToClipboard(apiKey)}><Copy size={18} /></button>
                    <button onClick={generateNewKey}><RefreshCw size={18} /></button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Keep your API key secure. Do not share it publicly.</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border dark:border-gray-700 p-6">
                <h2 className="text-xl font-semibold mb-4 flex items-center gap-2"><Code /> Example Usage</h2>
                <pre className="bg-gray-900 text-white p-4 rounded-lg overflow-x-auto relative">
                    <button onClick={() => copyToClipboard(codeSnippet)} className="absolute top-2 right-2 p-1"><Copy size={16}/></button>
                    <code>{codeSnippet}</code>
                </pre>
            </div>
        </div>
    );
};