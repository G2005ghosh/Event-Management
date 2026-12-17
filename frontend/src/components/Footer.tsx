"use client";

import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2 text-orange-500 text-xl font-black mb-3">
                <div className="h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-xl sm:rounded-2xl bg-gradient-to-br from-[#f97316] to-[#fb923c] shadow-md shadow-orange-500/20 text-white font-black text-lg sm:text-xl">
                  G
                </div>
                <span className="text-xl sm:text-2xl font-black tracking-tight text-white">Gatherly</span>
              </div>
              <p className="text-gray-400 text-sm max-w-xs">
                Connect industry professionals with cutting-edge conferences, workshops, and networking opportunities.
              </p>
            </div>
            <div className="flex gap-2">
              <Link href="/events" className="text-gray-400 hover:text-orange-400 transition font-sm">Explore Events</Link>
              <Link href="/about" className="text-gray-400 hover:text-orange-400 transition font-sm">About Us</Link>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-white mb-4 text-sm uppercase tracking-wider">Product</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link href="/features" className="hover:text-orange-400 transition">Features</Link></li>
              <li><Link href="/pricing" className="hover:text-orange-400 transition">Pricing</Link></li>
              <li><Link href="/integrations" className="hover:text-orange-400 transition">Integrations</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-white mb-4 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link href="/about" className="hover:text-orange-400 transition">About</Link></li>
              <li><Link href="/careers" className="hover:text-orange-400 transition">Careers</Link></li>
              <li><Link href="/blog" className="hover:text-orange-400 transition">Blog</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-white mb-4 text-sm uppercase tracking-wider">Resources</h4>
            <ul className="space-y-2 text-gray-400 text-sm">
              <li><Link href="/docs" className="hover:text-orange-400 transition">Docs</Link></li>
              <li><Link href="/api" className="hover:text-orange-400 transition">API</Link></li>
              <li><Link href="/status" className="hover:text-orange-400 transition">Status</Link></li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-500 text-sm copyright">2024 Gatherly. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="text-gray-500 hover:text-orange-400 transition footer-link">
              Twitter
            </Link>
            <Link href="#" className="text-gray-500 hover:text-orange-400 transition footer-link">
              LinkedIn
            </Link>
            <Link href="#" className="text-gray-500 hover:text-orange-400 transition footer-link">
              Discord
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
