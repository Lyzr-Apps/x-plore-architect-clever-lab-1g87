'use client'

import React, { useState } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { FiMapPin, FiHeart, FiMessageCircle, FiUsers, FiSettings, FiX, FiLock, FiAlertTriangle, FiChevronLeft, FiChevronRight, FiDroplet } from 'react-icons/fi'
import { HiSparkles } from 'react-icons/hi'

import EntrySection from './sections/EntrySection'
import DiscoverSection from './sections/DiscoverSection'
import type { MockProfile } from './sections/DiscoverSection'
import WhispersSection from './sections/WhispersSection'
import AdminDashboard from './sections/AdminDashboard'

// Agent IDs
const ESSENCE_ID = '69a2d64d978d93f884782de0'
const INDULGENCE_ID = '69a2d64de02cb3038620367a'

// Types
type AppState = 'registration' | 'main' | 'admin' | 'go_wild'
type MainTab = 'nearby' | 'sparks' | 'whispers' | 'synced'

interface AgentStatus {
  id: string
  name: string
  purpose: string
  active: boolean
}

// ErrorBoundary
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: '' };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-serif mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground text-sm">Try again</button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

// Markdown renderer
function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

// Profile Detail Modal
function ProfileDetailModal({ profile, onClose, isGoWild, onGoWild, indulgenceMsg, indulgenceLoading, onRequestIndulgence, essenceMsg, essenceLoading, onReport }: {
  profile: MockProfile
  onClose: () => void
  isGoWild: boolean
  onGoWild: () => void
  indulgenceMsg: string
  indulgenceLoading: boolean
  onRequestIndulgence: (action: string) => void
  essenceMsg: string
  essenceLoading: boolean
  onReport: () => void
}) {
  const [photoIdx, setPhotoIdx] = useState(0)
  const photos = Array.from({ length: profile.photos })

  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto">
      <div className="max-w-lg mx-auto min-h-screen">
        <div className="flex items-center justify-between p-4">
          <Button variant="ghost" onClick={onClose} className="text-muted-foreground p-1"><FiX size={20} /></Button>
          <span className="font-serif text-sm tracking-wide text-foreground">{profile.name}</span>
          <div className="w-8" />
        </div>

        {/* Photo carousel */}
        <div className="relative aspect-[3/4] bg-secondary mx-4">
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-8xl font-serif text-muted-foreground/10">{profile.name[0]}</span>
          </div>
          <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-1.5">
            {photos.map((_, i) => (
              <button key={i} onClick={() => setPhotoIdx(i)} className={`w-1.5 h-1.5 transition-all ${i === photoIdx ? 'bg-primary' : 'bg-white/30'}`} />
            ))}
          </div>
          {photoIdx > 0 && <button onClick={() => setPhotoIdx((p) => p - 1)} className="absolute left-2 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"><FiChevronLeft size={24} /></button>}
          {photoIdx < photos.length - 1 && <button onClick={() => setPhotoIdx((p) => p + 1)} className="absolute right-2 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"><FiChevronRight size={24} /></button>}
        </div>

        <div className="p-4 space-y-4">
          {/* Bio */}
          <div>
            <h3 className="font-serif text-xl text-foreground tracking-wide">{profile.name}, {profile.age}</h3>
            <div className="flex items-center gap-1 mt-1 text-muted-foreground">
              <FiMapPin size={12} />
              <span className="text-xs tracking-wide">{profile.distance}</span>
            </div>
            <p className="text-sm text-foreground/80 mt-3 tracking-wide leading-relaxed">{profile.bio}</p>
          </div>

          <Separator className="bg-border" />

          {/* Dirty Secrets Locker */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="font-serif text-sm tracking-wide flex items-center gap-2">
                <FiLock size={14} className="text-primary" /> Dirty Secrets Locker
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isGoWild ? (
                <Button size="sm" className="w-full bg-primary text-primary-foreground text-xs tracking-widest uppercase">Send Consent Request</Button>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FiLock size={12} />
                    <span className="text-xs tracking-wide">Go Wild subscription required</span>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => onRequestIndulgence('dirty_secrets')} disabled={indulgenceLoading} className="w-full text-xs tracking-widest uppercase border-primary/30 text-primary hover:bg-primary/10">
                    {indulgenceLoading ? 'Loading...' : 'Unlock with Go Wild'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Dark Desires */}
          <Card className="bg-card border-border">
            <CardHeader className="pb-2">
              <CardTitle className="font-serif text-sm tracking-wide flex items-center gap-2">
                <HiSparkles size={14} className="text-primary" /> Dark Desires
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isGoWild ? (
                <Button size="sm" className="w-full bg-primary text-primary-foreground text-xs tracking-widest uppercase">Explore Desires</Button>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FiLock size={12} />
                    <span className="text-xs tracking-wide">Premium feature</span>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => onRequestIndulgence('dark_desires')} disabled={indulgenceLoading} className="w-full text-xs tracking-widest uppercase border-primary/30 text-primary hover:bg-primary/10">
                    {indulgenceLoading ? 'Loading...' : 'Unlock with Go Wild'}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Indulgence message */}
          {indulgenceMsg && (
            <Card className="bg-primary/5 border-primary/20">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <HiSparkles className="text-primary" size={14} />
                  <span className="text-xs text-primary tracking-widest uppercase">Indulgence</span>
                </div>
                <div className="text-sm text-foreground leading-relaxed tracking-wide">{renderMarkdown(indulgenceMsg)}</div>
                <Button onClick={onGoWild} size="sm" className="mt-3 bg-primary text-primary-foreground text-xs tracking-widest uppercase">Go Wild Now</Button>
              </CardContent>
            </Card>
          )}

          <Separator className="bg-border" />

          {/* Report */}
          <Button variant="ghost" onClick={onReport} disabled={essenceLoading} className="w-full text-xs text-muted-foreground tracking-widest uppercase hover:text-destructive">
            <FiAlertTriangle size={12} className="mr-2" /> {essenceLoading ? 'Submitting...' : 'Report Profile'}
          </Button>
          {essenceMsg && (
            <Card className="bg-secondary/50 border-border">
              <CardContent className="p-4">
                <div className="text-sm text-foreground leading-relaxed tracking-wide">{renderMarkdown(essenceMsg)}</div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

// Go Wild Section
function GoWildOverlay({ onClose, onSubscribe, isSubscribed }: { onClose: () => void; onSubscribe: () => void; isSubscribed: boolean }) {
  return (
    <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm overflow-y-auto">
      <div className="max-w-lg mx-auto min-h-screen p-4">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={onClose} className="text-muted-foreground p-1"><FiX size={20} /></Button>
          <span className="font-serif text-sm tracking-widest uppercase text-primary">Go Wild</span>
          <div className="w-8" />
        </div>

        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto bg-primary/10 border-2 border-primary flex items-center justify-center mb-4">
            <HiSparkles className="text-primary" size={32} />
          </div>
          <h2 className="font-serif text-2xl text-foreground tracking-wide mb-2">Unlock Your Desires</h2>
          <p className="text-sm text-muted-foreground tracking-wide leading-relaxed">Premium access to the most intimate features of X-plore</p>
        </div>

        <div className="space-y-3 mb-8">
          {[
            { title: 'Private Content Access', desc: 'View and share Dirty Secrets and Dark Desires' },
            { title: 'Silver Tongue', desc: 'AI-crafted message suggestions for deeper connections' },
            { title: 'Get Wet Go Wet', desc: 'Real-time intimacy coordination with matched users' },
            { title: 'Founders Status', desc: 'Early access badge and priority features' },
          ].map((f) => (
            <Card key={f.title} className="bg-card border-border">
              <CardContent className="p-4 flex items-start gap-3">
                <div className="w-8 h-8 bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <HiSparkles className="text-primary" size={14} />
                </div>
                <div>
                  <p className="text-sm text-foreground tracking-wide font-serif">{f.title}</p>
                  <p className="text-xs text-muted-foreground tracking-wide mt-0.5">{f.desc}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {isSubscribed ? (
          <div className="text-center space-y-3">
            <Badge className="bg-primary/20 text-primary border-primary/30 tracking-widest uppercase text-xs px-4 py-1">Active Subscriber</Badge>
            <p className="text-xs text-muted-foreground tracking-wide">Your Go Wild subscription is active</p>
          </div>
        ) : (
          <div className="space-y-3">
            <Button onClick={onSubscribe} className="w-full bg-primary text-primary-foreground tracking-widest uppercase text-xs py-6 font-sans shadow-lg shadow-primary/20">
              Go Wild - $14.99/month
            </Button>
            <p className="text-center text-[10px] text-muted-foreground tracking-wider">Cancel anytime. Founders pricing locked in.</p>
          </div>
        )}

        <Card className="bg-card border-border mt-6">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground tracking-wider uppercase">Founders Progress</p>
            <p className="font-serif text-lg text-primary mt-1">12,847 / 100,000</p>
            <div className="w-full h-1 bg-secondary mt-2"><div className="h-full bg-primary" style={{ width: '12.8%' }} /></div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Main Page
export default function Page() {
  const [appState, setAppState] = useState<AppState>('registration')
  const [mainTab, setMainTab] = useState<MainTab>('nearby')
  const [sampleMode, setSampleMode] = useState(false)
  const [isGoWild, setIsGoWild] = useState(false)
  const [getWetActive, setGetWetActive] = useState(false)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // Profile modal state
  const [selectedProfile, setSelectedProfile] = useState<MockProfile | null>(null)
  const [showGoWild, setShowGoWild] = useState(false)

  // Onboarding state
  const [onboardingMsg, setOnboardingMsg] = useState('')
  const [onboardingLoading, setOnboardingLoading] = useState(false)
  const [onboardingStep, setOnboardingStep] = useState(0)
  const [onboardingTotalSteps, setOnboardingTotalSteps] = useState(4)

  // Indulgence state (profile modal)
  const [indulgenceMsg, setIndulgenceMsg] = useState('')
  const [indulgenceLoading, setIndulgenceLoading] = useState(false)

  // Essence state (report)
  const [essenceMsg, setEssenceMsg] = useState('')
  const [essenceLoading, setEssenceLoading] = useState(false)

  // Silver Tongue state
  const [silverTongueLoading, setSilverTongueLoading] = useState(false)
  const [silverTongueSuggestions, setSilverTongueSuggestions] = useState<Array<{ tone: string; text: string }>>([])
  const [silverTongueUsesLeft, setSilverTongueUsesLeft] = useState(3)

  const agents: AgentStatus[] = [
    { id: ESSENCE_ID, name: 'Essence', purpose: 'Trust, safety, onboarding, moderation', active: activeAgentId === ESSENCE_ID },
    { id: INDULGENCE_ID, name: 'Indulgence', purpose: 'Premium features, suggestions, coaching', active: activeAgentId === INDULGENCE_ID },
  ]

  // Handlers
  const handleFetchManifesto = async (step: number) => {
    setOnboardingLoading(true)
    setActiveAgentId(ESSENCE_ID)
    const result = await callAIAgent(
      `Deliver the Consent First Manifesto for a new user entering X-plore. This is step ${step} of the onboarding process.`,
      ESSENCE_ID
    )
    if (result.success) {
      const data = result.response?.result
      setOnboardingMsg(data?.message || data?.text || '')
      setOnboardingStep(typeof data?.step === 'number' ? data.step : step)
      setOnboardingTotalSteps(typeof data?.total_steps === 'number' && data.total_steps > 0 ? data.total_steps : 4)
    }
    setOnboardingLoading(false)
    setActiveAgentId(null)
  }

  const handleRequestIndulgence = async (action: string) => {
    setIndulgenceLoading(true)
    setActiveAgentId(INDULGENCE_ID)
    const msg = action === 'dirty_secrets'
      ? "A user is viewing the Dirty Secrets Locker but doesn't have Go Wild subscription. Deliver a Go Wild conversion prompt."
      : "A user is viewing Dark Desires but doesn't have Go Wild subscription. Deliver a Go Wild conversion prompt."
    const result = await callAIAgent(msg, INDULGENCE_ID)
    if (result.success) {
      const data = result.response?.result
      setIndulgenceMsg(data?.message || data?.text || '')
    }
    setIndulgenceLoading(false)
    setActiveAgentId(null)
  }

  const handleReport = async () => {
    setEssenceLoading(true)
    setActiveAgentId(ESSENCE_ID)
    const result = await callAIAgent(
      'A user has reported this profile for concerning behavior. Acknowledge the report and guide through the process.',
      ESSENCE_ID
    )
    if (result.success) {
      const data = result.response?.result
      setEssenceMsg(data?.message || data?.text || '')
    }
    setEssenceLoading(false)
    setActiveAgentId(null)
  }

  const handleSilverTongue = async (context: string) => {
    if (silverTongueUsesLeft <= 0) return
    setSilverTongueLoading(true)
    setActiveAgentId(INDULGENCE_ID)
    const result = await callAIAgent(
      `I need 3 Silver Tongue message suggestions for a conversation. The context is: ${context}. Provide playful, thoughtful, and bold suggestions.`,
      INDULGENCE_ID
    )
    if (result.success) {
      const data = result.response?.result
      const suggestions = Array.isArray(data?.suggestions) ? data.suggestions : []
      if (suggestions.length > 0) {
        setSilverTongueSuggestions(suggestions.map((s: { tone?: string; text?: string }) => ({ tone: s?.tone || 'playful', text: s?.text || '' })))
      } else {
        const msg = data?.message || data?.text || ''
        setSilverTongueSuggestions([
          { tone: 'playful', text: msg || 'Something playful and light...' },
          { tone: 'thoughtful', text: 'A deeper, more meaningful connection...' },
          { tone: 'bold', text: 'Something daring and direct...' },
        ])
      }
      setSilverTongueUsesLeft((prev) => Math.max(0, prev - 1))
    }
    setSilverTongueLoading(false)
    setActiveAgentId(null)
  }

  const handleProfileSelect = (profile: MockProfile) => {
    setSelectedProfile(profile)
    setIndulgenceMsg('')
    setEssenceMsg('')
  }

  const tabItems: { key: MainTab; icon: React.ReactNode; label: string }[] = [
    { key: 'nearby', icon: <FiMapPin size={18} />, label: 'Nearby' },
    { key: 'sparks', icon: <FiHeart size={18} />, label: 'Sparks' },
    { key: 'whispers', icon: <FiMessageCircle size={18} />, label: 'Whispers' },
    { key: 'synced', icon: <FiUsers size={18} />, label: 'Synced' },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground">
        {/* Registration / Onboarding */}
        {appState === 'registration' && (
          <EntrySection
            onComplete={() => setAppState('main')}
            onboardingMessage={onboardingMsg}
            onboardingLoading={onboardingLoading}
            onboardingStep={onboardingStep}
            onboardingTotalSteps={onboardingTotalSteps}
            onFetchManifesto={handleFetchManifesto}
          />
        )}

        {/* Admin */}
        {appState === 'admin' && (
          <div className="h-screen">
            <AdminDashboard onBack={() => setAppState('main')} />
          </div>
        )}

        {/* Go Wild Overlay */}
        {showGoWild && (
          <GoWildOverlay
            onClose={() => setShowGoWild(false)}
            onSubscribe={() => { setIsGoWild(true); setShowGoWild(false) }}
            isSubscribed={isGoWild}
          />
        )}

        {/* Profile Detail Modal */}
        {selectedProfile && (
          <ProfileDetailModal
            profile={selectedProfile}
            onClose={() => setSelectedProfile(null)}
            isGoWild={isGoWild}
            onGoWild={() => { setSelectedProfile(null); setShowGoWild(true) }}
            indulgenceMsg={indulgenceMsg}
            indulgenceLoading={indulgenceLoading}
            onRequestIndulgence={handleRequestIndulgence}
            essenceMsg={essenceMsg}
            essenceLoading={essenceLoading}
            onReport={handleReport}
          />
        )}

        {/* Main App */}
        {appState === 'main' && (
          <div className="h-screen flex flex-col max-w-lg mx-auto">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-card">
              <span className="font-serif text-lg tracking-widest text-primary">X-plore</span>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2">
                  <Label htmlFor="sample" className="text-[10px] text-muted-foreground tracking-wider">Sample Data</Label>
                  <Switch id="sample" checked={sampleMode} onCheckedChange={setSampleMode} className="data-[state=checked]:bg-primary" />
                </div>
                <Button variant="ghost" size="sm" onClick={() => setShowGoWild(true)} className="text-primary p-1" title="Go Wild">
                  <HiSparkles size={18} />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => setAppState('admin')} className="text-muted-foreground hover:text-foreground p-1" title="Admin">
                  <FiSettings size={18} />
                </Button>
              </div>
            </div>

            {/* Get Wet indicator */}
            {getWetActive && (
              <div className="bg-blue-500/10 border-b border-blue-500/20 px-4 py-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FiDroplet className="text-blue-400" size={14} />
                  <span className="text-xs text-blue-400 tracking-widest uppercase">Get Wet Active</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setGetWetActive(false)} className="text-blue-400 text-xs h-6 px-2">End</Button>
              </div>
            )}

            {/* Content */}
            <div className="flex-1 overflow-hidden relative">
              {mainTab === 'whispers' ? (
                <WhispersSection
                  sampleMode={sampleMode}
                  silverTongueLoading={silverTongueLoading}
                  silverTongueSuggestions={silverTongueSuggestions}
                  silverTongueUsesLeft={silverTongueUsesLeft}
                  onRequestSilverTongue={handleSilverTongue}
                />
              ) : (
                <DiscoverSection
                  activeSubTab={mainTab === 'sparks' ? 'sparks' : mainTab === 'synced' ? 'synced' : 'nearby'}
                  onProfileSelect={handleProfileSelect}
                  sampleMode={sampleMode}
                />
              )}
            </div>

            {/* Get Wet FAB */}
            {!getWetActive && sampleMode && (
              <button onClick={() => setGetWetActive(true)} className="absolute bottom-24 right-4 w-12 h-12 bg-blue-500/20 border border-blue-500/30 flex items-center justify-center transition-all duration-200 hover:bg-blue-500/30 z-30 shadow-lg">
                <FiDroplet className="text-blue-400" size={20} />
              </button>
            )}

            {/* Bottom tabs */}
            <div className="border-t border-border bg-card flex">
              {tabItems.map((tab) => (
                <button key={tab.key} onClick={() => setMainTab(tab.key)} className={`flex-1 flex flex-col items-center py-3 gap-1 transition-colors ${mainTab === tab.key ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                  {tab.icon}
                  <span className="text-[10px] tracking-widest uppercase">{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Agent Status */}
            <div className="border-t border-border bg-card px-4 py-2">
              <div className="flex items-center justify-between">
                <span className="text-[9px] text-muted-foreground tracking-widest uppercase">Agents</span>
                <div className="flex items-center gap-3">
                  {agents.map((agent) => (
                    <div key={agent.id} className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 ${agent.active ? 'bg-primary animate-pulse' : 'bg-muted-foreground/30'}`} />
                      <span className={`text-[9px] tracking-wider ${agent.active ? 'text-primary' : 'text-muted-foreground'}`}>{agent.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
