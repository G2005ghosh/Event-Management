"use client";

import { useState } from "react"

export function PricingSection() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  return (
    <section className="py-24 md:py-32 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-6">
        <div className="stagger-container text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-gray-100 mb-4 text-gradient-accent">
            Simple Transparent Pricing
          </h2>
          <p className="text-gray-600 dark:text-gray-400 text-lg max-w-2xl mx-auto">
            Fair pricing that grows with your events. No hidden fees, just the features you need.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Free Plan */}
          <div className="feature-card relative overflow-hidden border border-orange-200 bg-orange-50">
            <span className="absolute top-0 right-0 bg-orange-600 text-white text-xs font-bold px-2 py-1">Most Popular</span>
            <div className="p-6">
              <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-1">Free</h3>
              <p className="text-gray-500 text-sm mb-6">Perfect for small events getting started</p>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Up to 50 attendees</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Basic event scheduling</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Email support</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Community forum</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
              </div>
              <div className="pt-6 border-t border-orange-200">
                <p className="text-2xl font-bold text-orange-600 monthly">$0</p>
                <p className="text-gray-500 text-sm">/ month</p>
              </div>
              <button
                className="btn-modern btn-secondary w-full mt-4 px-6 py-3 font-medium text-sm"
                type="button"
              >
                Get Started Free
              </button>
            </div>
          </div>

          {/* Pro Plan */}
          <div className="feature-card relative overflow-hidden feature-card-elevated bg-white border border-orange-100">
            <span className="absolute top-0 right-0 bg-orange-600 text-white text-xs font-bold px-2 py-1">Most Popular</span>
            <div className="p-6">
              <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-1">Pro</h3>
              <p className="text-gray-500 text-sm mb-6">For growing events and teams</p>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Up to 500 attendees</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Advanced analytics</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Custom branding</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">API access</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Priority support</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Integrations</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
              </div>
              <div className="pt-6 border-t border-orange-200">
                <p className="text-2xl font-bold text-orange-600 monthly">$49</p>
                <p className="text-gray-500 text-sm">/ month</p>
              </div>
              <button
                className="btn-modern btn-primary w-full mt-4 px-6 py-3 font-medium text-sm"
                type="button"
              >
                Start Pro Trial
              </button>
            </div>
          </div>

          {/* Enterprise Plan */}
          <div className="feature-card relative overflow-hidden border border-orange-200 bg-orange-50">
            <span className="absolute top-0 right-0 bg-orange-600 text-white text-xs font-bold px-2 py-1">Enterprise</span>
            <div className="p-6">
              <h3 className="text-xl font-medium text-gray-900 dark:text-gray-100 mb-1">Enterprise</h3>
              <p className="text-gray-500 text-sm mb-6">For large organizations</p>
              <div className="space-y-4">
                <div>
                  <p className="text-gray-600 text-sm mb-1">Unlimited attendees</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Custom analytics</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Dedicated account manager</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">SLA guarantee</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">On-premise option</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm mb-1">Custom integrations</p>
                  <p className="text-orange-600 font-medium text-sm">✓</p>
                </div>
              </div>
              <div className="pt-6 border-t border-orange-200">
                <p className="text-2xl font-bold text-orange-600 monthly">Custom</p>
                <p className="text-gray-500 text-sm">/ month</p>
              </div>
              <button
                className="btn-modern btn-primary w-full mt-4 px-6 py-3 font-medium text-sm"
                type="button"
              >
                Contact Sales
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
