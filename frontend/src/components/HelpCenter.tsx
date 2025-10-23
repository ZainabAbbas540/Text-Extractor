import React, { useState } from 'react';
import { HelpCircle, Search } from 'lucide-react';

const faqs = [
    { q: 'What file types are supported?', a: 'We support JPG, PNG, WEBP, and single-page PDFs.' },
    { q: 'Is there a file size limit?', a: 'Yes, the maximum file size is 10MB per image.' },
    { q: 'How accurate is the text extraction?', a: 'Our advanced OCR engine provides over 99% accuracy for high-quality images.' },
    { q: 'Can it read handwritten text?', a: 'Our premium engine has capabilities for reading clear, printed-style handwriting, but cursive or messy handwriting may have lower accuracy.' },
    { q: 'Is my data secure?', a: 'Yes, we prioritize your privacy. All uploaded images and extracted text are encrypted and automatically deleted from our servers after 24 hours.' }
];

export const HelpCenter: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const filteredFaqs = faqs.filter(faq => faq.q.toLowerCase().includes(searchTerm.toLowerCase()) || faq.a.toLowerCase().includes(searchTerm.toLowerCase()));

    return (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-3xl font-bold text-center mb-4 flex items-center justify-center gap-2"><HelpCircle /> Help Center</h1>
            <p className="text-lg text-gray-600 dark:text-gray-300 text-center mb-8">Find answers to common questions about TextExtract.</p>

            <div className="relative mb-8">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                <input 
                    type="text"
                    placeholder="Search for answers..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full p-4 pl-12 border border-gray-300 dark:border-gray-600 rounded-full bg-white dark:bg-gray-700"
                />
            </div>

            <div className="space-y-4">
                {filteredFaqs.map((faq, index) => (
                    <details key={index} className="bg-white dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                        <summary className="font-semibold cursor-pointer">{faq.q}</summary>
                        <p className="mt-2 text-gray-600 dark:text-gray-300">{faq.a}</p>
                    </details>
                ))}
                 {filteredFaqs.length === 0 && <p className="text-center text-gray-500">No results found.</p>}
            </div>
        </div>
    );
};