'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiMapPin, FiHeart, FiX, FiUsers, FiLock } from 'react-icons/fi'
import { HiSparkles } from 'react-icons/hi'

export interface MockProfile {
  id: string
  name: string
  age: number
  distance: string
  status: string[]
  bio: string
  photos: number
}

const MOCK_PROFILES: MockProfile[] = [
  { id: '1', name: 'Valentina', age: 28, distance: '0.3 mi', status: ['Online', 'Go Wild'], bio: 'Art curator with a taste for midnight conversations.', photos: 4 },
  { id: '2', name: 'Marcus', age: 34, distance: '0.8 mi', status: ['Active'], bio: 'Architect of experiences. Wine connoisseur.', photos: 3 },
  { id: '3', name: 'Selene', age: 26, distance: '1.2 mi', status: ['Online', 'Wet'], bio: 'Dancer and dreamer. Looking for bold connections.', photos: 5 },
  { id: '4', name: 'Kai', age: 31, distance: '0.5 mi', status: ['Go Wild', 'Active'], bio: 'Photographer. Capturing beauty in every form.', photos: 6 },
  { id: '5', name: 'Isabelle', age: 29, distance: '2.1 mi', status: ['Online'], bio: 'Sommelier by day, storyteller by night.', photos: 3 },
  { id: '6', name: 'Dante', age: 36, distance: '0.9 mi', status: ['Active', 'Go Wild'], bio: 'Music producer. Every rhythm tells a story.', photos: 4 },
  { id: '7', name: 'Aria', age: 24, distance: '1.5 mi', status: ['Online', 'Wet'], bio: 'Poet. Finding meaning in the spaces between words.', photos: 3 },
  { id: '8', name: 'Zara', age: 32, distance: '0.7 mi', status: ['Go Wild'], bio: 'Fashion designer with a passion for the unconventional.', photos: 5 },
  { id: '9', name: 'Leo', age: 30, distance: '1.8 mi', status: ['Active'], bio: 'Chef. I create art you can taste.', photos: 4 },
  { id: '10', name: 'Nova', age: 27, distance: '0.4 mi', status: ['Online', 'Active'], bio: 'Yoga instructor. Connection begins with presence.', photos: 3 },
  { id: '11', name: 'Orion', age: 33, distance: '3.0 mi', status: ['Go Wild', 'Wet'], bio: 'Tattoo artist. Every mark tells a story.', photos: 6 },
  { id: '12', name: 'Lux', age: 25, distance: '1.1 mi', status: ['Online'], bio: 'DJ. I set the mood for the night.', photos: 4 },
]

const SYNCED_PROFILES = MOCK_PROFILES.slice(0, 6).map((p) => ({ ...p, canSeeSecrets: Math.random() > 0.5, reviewed: Math.random() > 0.5 }))

interface DiscoverProps {
  activeSubTab: 'nearby' | 'sparks' | 'synced'
  onProfileSelect: (profile: MockProfile) => void
  sampleMode: boolean
}

const STATUS_COLORS: Record<string, string> = {
  Online: 'bg-green-600/20 text-green-400 border-green-600/30',
  Wet: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Go Wild': 'bg-primary/20 text-primary border-primary/30',
  Active: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
}

export default function DiscoverSection({ activeSubTab, onProfileSelect, sampleMode }: DiscoverProps) {
  const [activeFilter, setActiveFilter] = useState<string>('All')
  const [sparkIndex, setSparkIndex] = useState(0)
  const [swipeDir, setSwipeDir] = useState<'left' | 'right' | null>(null)
  const [matchFound, setMatchFound] = useState(false)
  const [syncedFilter, setSyncedFilter] = useState<'all' | 'secrets' | 'reviewed'>('all')
  const filters = ['All', 'Online', 'Wet', 'Go Wild', 'Active']

  const profiles = sampleMode ? MOCK_PROFILES : []
  const filtered = activeFilter === 'All' ? profiles : profiles.filter((p) => p.status.includes(activeFilter))

  const handleSwipe = (dir: 'left' | 'right') => {
    setSwipeDir(dir)
    if (dir === 'right' && Math.random() < 0.3) {
      setTimeout(() => { setMatchFound(true) }, 400)
      setTimeout(() => { setMatchFound(false); setSwipeDir(null); setSparkIndex((prev) => (prev + 1) % profiles.length) }, 3500)
    } else {
      setTimeout(() => { setSwipeDir(null); setSparkIndex((prev) => (prev + 1) % profiles.length) }, 400)
    }
  }

  const filteredSynced = syncedFilter === 'all' ? SYNCED_PROFILES : syncedFilter === 'secrets' ? SYNCED_PROFILES.filter((p) => p.canSeeSecrets) : SYNCED_PROFILES.filter((p) => p.reviewed)

  // --- NEARBY TAB ---
  if (activeSubTab === 'nearby') {
    return (
      <div className="flex flex-col h-full">
        <div className="px-4 pt-4 pb-2">
          <h2 className="font-serif text-xl tracking-wide text-foreground mb-3">Discover</h2>
          <ScrollArea className="w-full">
            <div className="flex gap-2 pb-2">
              {filters.map((f) => (
                <button key={f} onClick={() => setActiveFilter(f)} className={`px-4 py-1.5 text-xs tracking-widest uppercase whitespace-nowrap transition-all duration-200 border ${activeFilter === f ? 'bg-primary/20 text-primary border-primary/40' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'}`}>
                  {f}
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>
        <Separator className="bg-border" />
        <ScrollArea className="flex-1 px-4 py-4">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <FiMapPin className="text-muted-foreground" size={32} />
              <p className="text-sm text-muted-foreground tracking-wide">
                {sampleMode ? 'No profiles match this filter' : 'Enable Sample Data to explore profiles'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {filtered.map((profile) => (
                <Card key={profile.id} onClick={() => onProfileSelect(profile)} className="bg-card border-border cursor-pointer transition-all duration-200 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 overflow-hidden">
                  <div className="aspect-[3/4] bg-secondary relative">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-3xl font-serif text-muted-foreground/30">{profile.name[0]}</span>
                    </div>
                    <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                      <p className="font-serif text-sm text-white tracking-wide">{profile.name}, {profile.age}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <FiMapPin size={10} className="text-white/60" />
                        <span className="text-xs text-white/60 tracking-wide">{profile.distance}</span>
                      </div>
                    </div>
                  </div>
                  <CardContent className="p-2">
                    <div className="flex flex-wrap gap-1">
                      {profile.status.map((s) => (
                        <Badge key={s} variant="outline" className={`text-[10px] tracking-wider px-1.5 py-0 border ${STATUS_COLORS[s] || 'bg-muted text-muted-foreground border-border'}`}>{s}</Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    )
  }

  // --- SPARKS TAB ---
  if (activeSubTab === 'sparks') {
    const currentProfile = profiles[sparkIndex % Math.max(profiles.length, 1)]

    if (!sampleMode || !currentProfile) {
      return (
        <div className="flex flex-col items-center justify-center h-full gap-4 p-4">
          <HiSparkles className="text-muted-foreground" size={48} />
          <p className="text-sm text-muted-foreground tracking-wide text-center">Enable Sample Data to start discovering sparks</p>
        </div>
      )
    }

    if (matchFound) {
      return (
        <div className="flex flex-col items-center justify-center h-full gap-6 p-4">
          <div className="relative">
            <div className="w-24 h-24 bg-primary/20 border-2 border-primary flex items-center justify-center animate-pulse">
              <HiSparkles className="text-primary" size={40} />
            </div>
            <div className="absolute -inset-4 border border-primary/20 animate-ping" />
          </div>
          <div className="text-center space-y-2">
            <h3 className="font-serif text-2xl text-primary tracking-wide">Spark Ignited</h3>
            <p className="text-sm text-muted-foreground tracking-wide">You and {currentProfile.name} have a mutual connection</p>
          </div>
        </div>
      )
    }

    return (
      <div className="flex flex-col items-center justify-center h-full p-4 gap-6">
        <div className={`w-full max-w-sm transition-all duration-300 ${swipeDir === 'left' ? '-translate-x-full opacity-0' : swipeDir === 'right' ? 'translate-x-full opacity-0' : ''}`}>
          <Card className="bg-card border-border overflow-hidden shadow-lg">
            <div className="aspect-[3/4] bg-secondary relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl font-serif text-muted-foreground/20">{currentProfile.name[0]}</span>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                <p className="font-serif text-2xl text-white tracking-wide">{currentProfile.name}, {currentProfile.age}</p>
                <div className="flex items-center gap-1 mt-1">
                  <FiMapPin size={12} className="text-white/60" />
                  <span className="text-sm text-white/60 tracking-wide">{currentProfile.distance}</span>
                </div>
                <p className="text-xs text-white/50 mt-2 tracking-wide leading-relaxed">{currentProfile.bio}</p>
              </div>
            </div>
          </Card>
        </div>
        <div className="flex items-center gap-8">
          <Button onClick={() => handleSwipe('left')} variant="outline" className="w-14 h-14 rounded-full border-destructive/40 text-destructive hover:bg-destructive/10 p-0">
            <FiX size={24} />
          </Button>
          <Button onClick={() => handleSwipe('right')} className="w-16 h-16 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 p-0 shadow-lg shadow-primary/20">
            <FiHeart size={28} />
          </Button>
        </div>
      </div>
    )
  }

  // --- SYNCED TAB ---
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 pt-4 pb-2">
        <h2 className="font-serif text-xl tracking-wide text-foreground mb-3">Synced</h2>
        <div className="flex gap-2">
          {(['all', 'secrets', 'reviewed'] as const).map((f) => (
            <button key={f} onClick={() => setSyncedFilter(f)} className={`px-4 py-1.5 text-xs tracking-widest uppercase transition-all duration-200 border ${syncedFilter === f ? 'bg-primary/20 text-primary border-primary/40' : 'bg-secondary text-muted-foreground border-border hover:border-primary/30'}`}>
              {f === 'all' ? 'All' : f === 'secrets' ? 'Can See Secrets' : 'Reviewed'}
            </button>
          ))}
        </div>
      </div>
      <Separator className="bg-border" />
      <ScrollArea className="flex-1 px-4 py-4">
        {!sampleMode ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <FiUsers className="text-muted-foreground" size={32} />
            <p className="text-sm text-muted-foreground tracking-wide">Enable Sample Data to view connections</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {filteredSynced.map((profile) => (
              <Card key={profile.id} onClick={() => onProfileSelect(profile)} className="bg-card border-border cursor-pointer transition-all duration-200 hover:border-primary/30 overflow-hidden">
                <div className="aspect-square bg-secondary relative">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-3xl font-serif text-muted-foreground/30">{profile.name[0]}</span>
                  </div>
                  {profile.canSeeSecrets && (
                    <div className="absolute top-2 right-2">
                      <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] tracking-wider"><FiLock size={8} className="mr-1" /> Secrets</Badge>
                    </div>
                  )}
                </div>
                <CardContent className="p-3">
                  <p className="font-serif text-sm text-foreground tracking-wide">{profile.name}, {profile.age}</p>
                  <p className="text-xs text-muted-foreground tracking-wide mt-1">{profile.distance}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  )
}
