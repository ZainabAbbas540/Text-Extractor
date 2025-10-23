// --- START OF FILE frontend/src/components/TermsOfService.tsx ---

import React from 'react';

export const TermsOfService: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 border dark:border-gray-700 shadow-lg">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">Terms of Service</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">Last updated: August 8, 2025</p>

        <div className="space-y-6 text-gray-700 dark:text-gray-300">
          <p>
            Please read these Terms of Service ("Terms", "Terms of Service") carefully before using the TextExtract website (the "Service") operated by us.
          </p>

          <section>
            <h2 className="text-xl font-semibold mb-2">1. Accounts</h2>
            <p>
              When you create an account with us, you must provide us with information that is accurate, complete, and current at all times. Failure to do so constitutes a breach of the Terms, which may result in immediate termination of your account on our Service. You are responsible for safeguarding the password that you use to access the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">2. Use of Service</h2>
            <p>
              You agree not to use the service for any illegal or unauthorized purpose. You must not, in the use of the Service, violate any laws in your jurisdiction. You are solely responsible for the content you upload and process through the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">3. Termination</h2>
            <p>
              We may terminate or suspend your account immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">4. Limitation of Liability</h2>
            <p>
              In no event shall TextExtract, nor its directors, employees, partners, agents, suppliers, or affiliates, be liable for any indirect, incidental, special, consequential or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your access to or use of or inability to access or use the Service.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-2">5. Changes</h2>
            <p>
              We reserve the right, at our sole discretion, to modify or replace these Terms at any time. We will try to provide at least 30 days' notice prior to any new terms taking effect.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};