
import applianceImage from '../../assets/image.png'
import AuthImagePanel from '../../components/auth-image-panel'
import CommonButton from '../../components/button'

const terms = [
  ['Acceptance', 'By using the All Desert Appliances app, you agree to comply with these terms and applicable laws.'],
  ['Usage', 'This app is for personal use and may not be used for commercial purposes without permission.'],
  ['Account', 'You are responsible for keeping your account secure and for activity that occurs within it.'],
  ['Content', 'You must not upload content that violates copyright, privacy, or applicable laws.'],
  ['Changes', 'We may update these terms from time to time. Changes will be posted in the app.'],
]

const privacy = [
  ['Data Collection', 'We may collect personal information you provide, such as your name and email, to support your account.'],
  ['Data Usage', 'Information is used to provide, maintain, and improve our services.'],
  ['Security', 'We take reasonable measures to protect personal information from unauthorized access.'],
  ['Data Sharing', 'We do not share personal information except with your consent or when required by law.'],
  ['Your Rights', 'You may contact us to request access to, correction of, or deletion of your personal information.'],
]

function PrivacyPolicy() {
  const handleAgree = () => {
    console.log('User accepted Terms & Conditions')
  }

  const handleDecline = () => {
    console.log('User declined Terms & Conditions')
  }

  return (
    <main className="grid min-h-screen bg-white md:grid-cols-2">
      <AuthImagePanel backgroundImage={applianceImage} />

      <section className="flex min-h-screen items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md">
          <h1 className="mb-7 text-center text-2xl font-extrabold leading-tight tracking-tight text-gray-900 sm:text-3xl">
            Terms &amp; Conditions and<br /> Privacy policy
          </h1>

          <div className="space-y-3 text-[11px] leading-[1.35] text-gray-600">
            <div>
              <h2 className="font-medium text-gray-700">Terms and Conditions:</h2>
              <div className="space-y-2">
                {terms.map(([heading, text]) => (
                  <p key={heading}>
                    <strong className="font-medium text-gray-700">{heading}:</strong> {text}
                  </p>
                ))}
              </div>
            </div>

            <div>
              <h2 className="font-medium text-gray-700">Privacy Policy:</h2>
              <div className="space-y-2">
                {privacy.map(([heading, text]) => (
                  <p key={heading}>
                    <strong className="font-medium text-gray-700">{heading}:</strong> {text}
                  </p>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 space-y-3">
            <CommonButton
              type="button"
              onClick={handleAgree}
              className="w-full rounded bg-[#F7CF21] px-4 py-3 text-sm font-medium text-black transition-colors hover:bg-yellow-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-600"
              text="I Agree"
            />

            <CommonButton
              type="button"
              onClick={handleDecline}
              className="w-full rounded bg-black px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
              text="Decline"
            />
          </div>
        </div>
      </section>
    </main>
  )
}

export default PrivacyPolicy
