"use client";

import { useState } from "react"

export function FeaturesSection() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <section className="py-24 md:py-32 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-6">
        {/* Marquee + Section Header */}
        <div className="mb-12">
          <div className="marquee">
            <div className="marquee-inner">
              <div className="marquee-item flex items-center gap-8 text-orange-600 font-medium">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Conference Management
              </div>
              <div className="marquee-item flex items-center gap-8 text-orange-600 font-medium">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Event Analytics
              </div>
              <div className="marquee-item flex items-center gap-8 text-orange-600 font-medium">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Networking
              </div>
              <div className="marquee-item flex items-center gap-8 text-orange-600 font-medium">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                </svg>
                Sponsorship
              </div>
            </div>
          </div>

          <div className="stagger-container text-center mt-8">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4 text-gradient-accent">
              Features Built for Success
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
              A comprehensive platform designed to streamline event management, enhance attendee experience, and provide powerful analytics for organizers.
            </p>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Feature 1: Organizer Tools */}
          <div className="feature-card group cursor-pointer interactive-3d stagger-container">
            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zM9 9l2 2 4-4m5.618-4.016a2.25 2.25 0 012.846 2.32m-2.846 2.32a5.25 5.25 0 01-5.33 0"></path>
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">Organizer Tools</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Comprehensive event management, scheduling, and attendee tracking
            </p>
          </div>

          {/* Feature 2: Attendee Experience */}
          <div className="feature-card group cursor-pointer interactive-3d stagger-container">
            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">Attendee Experience</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Personalized schedules, networking, and interactive agenda
            </p>
          </div>

          {/* Feature 3: Data & Analytics */}
          <div className="feature-card group cursor-pointer interactive-3d stagger-container">
            <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center mx-auto mb-6">
              <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-2">Data & Analytics</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Real-time insights and comprehensive reports
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
