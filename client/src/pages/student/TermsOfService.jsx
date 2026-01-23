import React from 'react';
import Footer from '../../components/student/Footer';

const Terms = () => {
  return (
    <>
      <div className="min-h-screen bg-gray-50 py-20 px-4">
        <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md p-8 md:p-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-6">Terms of Service</h1>
          <p className="text-gray-600 mb-8">Last updated: January 23, 2026</p>

          <div className="space-y-6 text-gray-700">
            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">1. Acceptance of Terms</h2>
              <p>
                By accessing and using EduLearn, you accept and agree to be bound by the terms and provision of this agreement. 
                If you do not agree to these terms, please do not use our services.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">2. User Accounts</h2>
              <p className="mb-3">
                To access certain features of the platform, you must create an account. You agree to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Provide accurate and complete information</li>
                <li>Maintain the security of your account credentials</li>
                <li>Notify us immediately of any unauthorized access</li>
                <li>Be responsible for all activities under your account</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">3. Course Enrollment and Payment</h2>
              <p className="mb-3">
                When enrolling in courses:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Payments must be made through our designated payment method (bKash)</li>
                <li>All payments are subject to verification within 24 hours</li>
                <li>Course access is granted after payment verification</li>
                <li>Refunds are handled on a case-by-case basis</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">4. User Conduct</h2>
              <p className="mb-3">
                You agree not to:
              </p>
              <ul className="list-disc list-inside space-y-2 ml-4">
                <li>Share course content without authorization</li>
                <li>Use the platform for any illegal purposes</li>
                <li>Harass or abuse other users or instructors</li>
                <li>Attempt to gain unauthorized access to the platform</li>
                <li>Share your account credentials with others</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">5. Intellectual Property</h2>
              <p>
                All course content, including videos, documents, and materials, are protected by copyright and other intellectual 
                property rights. You may access content only for personal, non-commercial educational purposes.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">6. Course Access</h2>
              <p>
                Once enrolled, you will have access to course materials for the duration specified. We reserve the right to 
                modify, suspend, or discontinue any course at any time.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">7. Limitation of Liability</h2>
              <p>
                EduLearn and its instructors are not liable for any indirect, incidental, special, or consequential damages 
                arising from your use of the platform or course materials.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">8. Account Termination</h2>
              <p>
                We reserve the right to suspend or terminate your account if you violate these terms or engage in any 
                fraudulent or harmful activities.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">9. Changes to Terms</h2>
              <p>
                We may update these terms from time to time. We will notify you of any significant changes. 
                Your continued use of the platform constitutes acceptance of the modified terms.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-semibold text-gray-800 mb-3">10. Contact Information</h2>
              <p>
                For questions about these Terms of Service, please contact us at support@edulearn.com
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default Terms;
