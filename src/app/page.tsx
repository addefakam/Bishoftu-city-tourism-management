'use client'

import { SiteHeader } from '@/components/site-header'
import { HeroSection } from '@/components/hero-section'
import { DiscoverSection } from '@/components/discover-section'
import { VideoSection } from '@/components/video-section'
import { FeaturedHotelsSection } from '@/components/featured-hotels'
import { LiveRoomsSection } from '@/components/live-rooms-section'
import { EventsSection } from '@/components/events-section'
import { ItinerariesSection } from '@/components/itineraries-section'
import { VirtualBishoftuSection } from '@/components/virtual-bishoftu'
import { PlanTripSection } from '@/components/plan-trip-section'
import { NewsSection } from '@/components/news-section'
import { AboutSection } from '@/components/about-section'
import { EmergencyServicesSection } from '@/components/emergency-services'
import { PromoBand } from '@/components/promo-band'
import { SiteFooter } from '@/components/site-footer'
import { AiChatWidget } from '@/components/ai-chat-widget'
import { DashboardRouter } from '@/components/dashboards/dashboard-router'
import { useAuth } from '@/lib/auth'

export default function Home() {
  const { user, view } = useAuth()
  const showDashboard = user && view === 'dashboard'

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        {showDashboard ? (
          <DashboardRouter />
        ) : (
          <>
            <HeroSection />
            <DiscoverSection />
            <VideoSection />
            <FeaturedHotelsSection />
            <LiveRoomsSection />
            <EventsSection />
            <ItinerariesSection />
            <VirtualBishoftuSection />
            <PlanTripSection />
            <EmergencyServicesSection />
            <NewsSection />
            <AboutSection />
            <PromoBand />
          </>
        )}
      </main>
      <SiteFooter />
      <AiChatWidget />
    </div>
  )
}
