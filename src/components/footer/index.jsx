import { Link } from 'react-router-dom'
import logo from '../../assets/logo.webp'

const quickLinks = [
  { label: 'Home', to: '/' },
  { label: 'Appliance Repairs', to: '/appliance-repairs' },
  { label: 'Appliance Parts', to: '/appliance-parts' },
  { label: 'Used Appliances', to: '/used-appliances' },
  { label: 'Current Inventory', to: '/current-inventory' },
  { label: 'Financing', to: '/financing' },
  { label: 'Contact Us', to: '/contact-us' },
  { label: 'Bidding Place', to: '/bidding-place' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
]

const socialLinks = [
  { label: 'YouTube', href: 'https://www.youtube.com/', icon: 'ri-youtube-fill' },
  { label: 'Instagram', href: 'https://www.instagram.com/', icon: 'ri-instagram-line' },
  { label: 'Facebook', href: 'https://www.facebook.com/', icon: 'ri-facebook-fill' },
  { label: 'TikTok', href: 'https://www.tiktok.com/', icon: 'ri-tiktok-fill' },
  { label: 'X', href: 'https://x.com/', icon: 'ri-twitter-x-fill' },
]

function Footer() {
  return (
    <footer className="bg-black text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 md:grid-cols-[1fr_1.5fr_1.1fr] md:gap-8 md:px-8 lg:px-16">
        <div className="flex flex-col items-start">
          <Link to="/" aria-label="All Desert Appliance home">
            <img
              src={logo}
              alt="All Desert Appliance"
              className="h-24 w-28 object-contain brightness-0 invert"
            />
          </Link>
          <p className="mt-2 max-w-xs text-xs leading-5 text-gray-400">
            Appliance repairs, parts, and used appliances.
          </p>
          <ul className="mt-4 flex gap-3">
            {socialLinks.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="text-lg text-white transition-colors hover:text-[#F7CF21] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CF21]"
                >
                  <i aria-hidden="true" className={social.icon}></i>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-base font-medium text-white">Quick Links</h2>
          <ul className="mt-3 grid grid-flow-col grid-cols-2 grid-rows-4 gap-x-8 gap-y-2">
            {quickLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className="text-xs text-gray-400 transition-colors hover:text-[#F7CF21] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F7CF21]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-base font-medium text-white">Contact Us</h2>
          <ul className="mt-3 space-y-3 text-xs text-gray-400">
            <li className="flex items-start gap-2">
              <i aria-hidden="true" className="ri-map-pin-line mt-0.5 text-gray-400"></i>
              <a
                href="https://maps.google.com/?q=67-710+Ramon+Rd,+Cathedral+City,+CA+92234"
                target="_blank"
                rel="noreferrer"
                className="underline decoration-gray-600 underline-offset-2 transition-colors hover:text-[#F7CF21]"
              >
                67-710 Ramon Rd.<br />Cathedral City, CA 92234
              </a>
            </li>
            <li className="flex items-center gap-2">
              <i aria-hidden="true" className="ri-phone-line text-gray-400"></i>
              <a href="tel:+923338185347" className="transition-colors hover:text-[#F7CF21]">
                03338185347
              </a>
            </li>
            <li className="flex items-center gap-2">
              <i aria-hidden="true" className="ri-mail-line text-gray-400"></i>
              <a
                href="mailto:kareemusmani80@gmail.com"
                className="break-all transition-colors hover:text-[#F7CF21]"
              >
                kareemusmani80@gmail.com
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-gray-800 bg-[#171717]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-3 sm:flex-row sm:px-6 md:px-8 lg:px-16">
          <p className="text-[10px] text-gray-400">
            © {new Date().getFullYear()} All Desert Appliance. All Rights Reserved. Design By Kareem Usmani
          </p>
          <div className="flex items-center gap-1.5" aria-label="Accepted payment methods">
            <span className="rounded-sm bg-white px-1.5 py-1 text-[8px] font-bold italic text-blue-800">PayPal</span>
            <span className="rounded-sm bg-white px-1.5 py-1 text-[8px] font-bold text-red-600">Mastercard</span>
            <span className="rounded-sm bg-white px-1.5 py-1 text-[9px] font-extrabold italic text-blue-800">VISA</span>
            <span className="rounded-sm bg-blue-600 px-1.5 py-1 text-[8px] font-bold text-white">AMEX</span>
            <span className="rounded-sm bg-white px-1.5 py-1 text-[8px] font-bold text-orange-600">Discover</span>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
