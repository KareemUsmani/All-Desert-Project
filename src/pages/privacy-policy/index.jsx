import MarketplaceBanner from '../../components/marketplace-banner'

const policySections = [
  {
    title: '1. WHAT INFORMATION DO WE COLLECT?',
    paragraphs: [
      'Information You Provide: We collect information you enter on our Site when you create an account, register, engage in a transaction, search our products, contact us by telephone or through our email or otherwise participate in any active promotions, surveys or questionnaires. We may collect personally identifiable information such as your name, address, email address, payment information, shipping information and purchase history.',
      'Mobile Web and Apps: We may collect certain additional information from you when you access the Sites with mobile devices. This information may include location, device type, unique device identifiers, mobile operating system, mobile network information, and information you may provide through the settings preferences on your mobile device.',
      'Interest-Based Advertising: When you interact with the Sites, advertisements or other content provided by the Company or third parties on behalf of the Company may appear in your browser. These providers may use cookies and similar technologies to collect information about you to provide interest-based advertising.',
    ],
  },
  {
    title: '2. COOKIES.',
    paragraphs: [
      'A cookie is a text file that websites send to a visitor’s browser or other internet-connected device to uniquely identify the visitor’s browser. It allows the website to retain certain information and recognize that browser on return visits. You can disable or delete cookies by changing the settings on your Device or browser. Disabling cookies may prevent you from using effective features on the Sites and may reduce your experience.',
    ],
  },
  {
    title: '3. WHAT DO WE DO WITH COLLECTED INFORMATION.',
    paragraphs: [
      'We may use the information you provide to us, directly or indirectly, to process orders, communicate about your account, provide customer service, improve our services, administer promotions and surveys, and comply with applicable laws.',
    ],
  },
  {
    title: '4. SHARING OF INFORMATION.',
    paragraphs: [
      'We may share information we collect with our trusted third-party service providers that we engage to help administer and provide our services, process payments, and communicate with you. We require these providers to protect your information and use it only for the services they perform for us.',
    ],
  },
  {
    title: '5. CHILDREN’S PRIVACY RIGHTS.',
    paragraphs: [
      'We do not knowingly collect information from anyone under the age of thirteen (13). Our Sites are not intended for direct children under the age of thirteen (13) years old. Any user under the age of eighteen (18) must be accompanied by an adult when accessing the Sites.',
    ],
  },
  {
    title: '6. SECURITY.',
    paragraphs: [
      'We are committed to ensuring that your information is secure. In order to prevent unauthorized access or disclosure, we have put in place suitable physical, electronic and managerial procedures to safeguard and secure the information we collect online.',
    ],
  },
  {
    title: '7. LINKS TO OTHER SITES.',
    paragraphs: [
      'Our Sites may contain embedded links that enable you to visit other sites of interest. Once you have used these links to leave our site, you should note that we do not have control over that other website. Therefore, we cannot be responsible for the protection and privacy of any information which you provide while visiting such sites.',
    ],
  },
  {
    title: '8. WHAT CHOICES DO USERS HAVE?',
    paragraphs: [
      'You can choose not to disclose information to us. However, some of this information may be necessary to take advantage of our services or the Sites. You can opt out of promotional communications at any time and update your preferences or email settings through your account. You may also stop the collection of certain information by changing your browser or device settings.',
    ],
  },
  {
    title: '9. CHANGES IN POLICY.',
    paragraphs: [
      'The information we collect through or on our Sites is covered by this privacy policy in effect at the time the information is collected. We may change this policy from time to time and will post an updated policy at this location. Please review this page periodically to stay informed of the information we collect and the ways we use it.',
    ],
  },
  {
    title: '10. OUR SITE',
    paragraphs: [
      'This privacy policy is maintained for the United States of America. By using this Site, you authorize the export of your information to the USA and its storage and use as specified by this policy.',
    ],
  },
]

function PrivacyPolicy() {
  return (
    <main>
      <MarketplaceBanner />

      <section className="bg-white px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
        <div className="mx-auto max-w-4xl">
          <h1 className="text-center text-3xl font-extrabold tracking-tight text-[#0f172a] sm:text-4xl">
            Privacy Policy
          </h1>

          <div className="mt-8 space-y-7 text-[13px] leading-6 text-[#44506a] sm:text-sm">
            <div className="space-y-4">
              <p>
                Our business includes our affiliates (collectively “we”, “our”, “us”) and the Company. This policy explains how we collect, use, share and protect information obtained on our Privacy and Cookie Policy. This Policy describes how we collect, use, share and protect information obtained through our Services.
              </p>
              <p>
                This policy describes the information through our website, including, in particular, how and for what purpose we collect and use information. It explains how we protect information and your rights.
              </p>

              <div>
                <h2 className="mb-1 text-base font-bold text-gray-900">This Policy describes:</h2>
                <ul className="list-disc space-y-1 pl-5">
                  <li>How we collect and use personally identifiable information.</li>
                  <li>With whom we may share information.</li>
                  <li>The types of information we collect.</li>
                </ul>
              </div>

              <p>
                We want forth this Policy because we want you to be aware of the information we collect and help you make an informed decision about using our Sites and services. By visiting or using our Services, you acknowledge that you have read and accept this Policy.
              </p>
            </div>

            {policySections.map((section) => (
              <section key={section.title}>
                <h2 className="mb-3 text-base font-extrabold text-gray-900 sm:text-lg">
                  {section.title}
                </h2>
                <div className="space-y-4">
                  {section.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default PrivacyPolicy