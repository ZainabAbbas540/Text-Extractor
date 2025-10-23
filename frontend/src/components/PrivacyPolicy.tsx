// --- START OF FILE frontend/src/components/PrivacyPolicy.tsx ---

import React from 'react';

export const PrivacyPolicy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border dark:border-gray-700 shadow-lg">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Privacy Policy</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Last updated: August 8, 2025</p>

        <div className="space-y-6 text-gray-700 dark:text-gray-300">
          <p>
            Welcome to TextExtract. We are committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by TextExtract.
          </p>

          <section>
            <h2 className="text-xl font-semibold mb-2">1. Information We Collect</h2>
            <p>
              We collect information that you provide directly to us when you create an account, such as your name and email address. We also collect data related to your activity, such as the files you upload for processing.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">2. How We Use Your Information</h2>
            <p>
              We use the information we collect to operate, maintain, and provide you with the features and functionality of the service. Your uploaded files (images, PDFs) are processed on our secure servers to extract text and are not used for any other purpose.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">3. Data Retention and Security</h2>
            <p>
              To protect your privacy, all uploaded files and their extracted text results are automatically and permanently deleted from our servers after 24 hours. Your user account information is retained as long as your account is active. We take reasonable measures to protect your information from loss, theft, misuse, and unauthorized access.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">4. Sharing of Information</h2>
            <p>
              We do not share your personal information or your uploaded content with third parties, except as required by law.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">5. Changes to This Policy</h2>
            <p>
              We may update this privacy policy from time to time. We will notify you of any changes by posting the new privacy policy on this page. You are advised to review this Privacy Policy periodically for any changes.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">6. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us at support@textextract.com.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};