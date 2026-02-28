'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { FiChevronRight, FiShield, FiCheck } from 'react-icons/fi'

interface EntryProps {
  onComplete: () => void
  onboardingMessage: string
  onboardingLoading: boolean
  onboardingStep: number
  onboardingTotalSteps: number
  onFetchManifesto: (step: number) => void
}

export default function EntrySection({
  onComplete,
  onboardingMessage,
  onboardingLoading,
  onboardingStep,
  onboardingTotalSteps,
  onFetchManifesto,
}: EntryProps) {
  const [phase, setPhase] = useState<'register' | 'age' | 'onboarding'>('register')
  const [email, setEmail] = useState('')
  const [dobMonth, setDobMonth] = useState('')
  const [dobDay, setDobDay] = useState('')
  const [dobYear, setDobYear] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [ageError, setAgeError] = useState('')
  const [consentChecked, setConsentChecked] = useState(false)
  const [localStep, setLocalStep] = useState(1)
  const totalSteps = onboardingTotalSteps > 0 ? onboardingTotalSteps : 4

  const handleRegister = () => {
    if (email.includes('@')) {
      setPhase('age')
    }
  }

  const handleAgeVerify = () => {
    const year = parseInt(dobYear)
    const month = parseInt(dobMonth)
    const day = parseInt(dobDay)
    if (!year || !month || !day) {
      setAgeError('Please enter a valid date of birth')
      return
    }
    const age = new Date().getFullYear() - year
    if (age < 18) {
      setAgeError('You must be 18 or older to continue')
      return
    }
    if (!termsAccepted) {
      setAgeError('Please accept the terms to continue')
      return
    }
    setAgeError('')
    setPhase('onboarding')
    onFetchManifesto(1)
  }

  const handleNextStep = () => {
    const next = localStep + 1
    if (next > totalSteps) return
    setLocalStep(next)
    setConsentChecked(false)
    onFetchManifesto(next)
  }

  const handleEnter = () => {
    if (consentChecked) {
      onComplete()
    }
  }

  if (phase === 'register') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border bg-card shadow-lg">
          <CardHeader className="text-center pb-2">
            <div className="mx-auto mb-4">
              <span className="text-3xl font-serif tracking-widest text-primary">X-plore</span>
            </div>
            <CardTitle className="font-serif text-xl tracking-wide text-foreground">Begin Your Journey</CardTitle>
            <p className="text-muted-foreground text-sm mt-1 tracking-wide leading-relaxed">A space for authentic adult connection</p>
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm tracking-wide text-muted-foreground">Email Address</Label>
              <Input id="email" type="email" placeholder="your@email.com" value={email} onChange={(e) => setEmail(e.target.value)} className="bg-secondary border-border text-foreground placeholder:text-muted-foreground" />
            </div>
            <Button onClick={handleRegister} disabled={!email.includes('@')} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs py-6 font-sans">
              Continue <FiChevronRight className="ml-2" />
            </Button>
            <p className="text-center text-xs text-muted-foreground tracking-wide leading-relaxed">By continuing, you confirm you are 18 years or older</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (phase === 'age') {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border bg-card shadow-lg">
          <CardHeader className="text-center pb-2">
            <div className="flex items-center justify-center gap-2 mb-2">
              <FiShield className="text-primary" size={20} />
              <CardTitle className="font-serif text-xl tracking-wide text-foreground">Age Verification</CardTitle>
            </div>
            <p className="text-muted-foreground text-sm tracking-wide leading-relaxed">We must verify your age before proceeding</p>
          </CardHeader>
          <CardContent className="space-y-6 pt-4">
            <div className="space-y-2">
              <Label className="text-sm tracking-wide text-muted-foreground">Date of Birth</Label>
              <div className="grid grid-cols-3 gap-3">
                <Input placeholder="MM" value={dobMonth} onChange={(e) => setDobMonth(e.target.value)} maxLength={2} className="bg-secondary border-border text-foreground text-center placeholder:text-muted-foreground" />
                <Input placeholder="DD" value={dobDay} onChange={(e) => setDobDay(e.target.value)} maxLength={2} className="bg-secondary border-border text-foreground text-center placeholder:text-muted-foreground" />
                <Input placeholder="YYYY" value={dobYear} onChange={(e) => setDobYear(e.target.value)} maxLength={4} className="bg-secondary border-border text-foreground text-center placeholder:text-muted-foreground" />
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Checkbox id="terms" checked={termsAccepted} onCheckedChange={(v) => setTermsAccepted(v === true)} className="mt-1 border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
              <Label htmlFor="terms" className="text-xs text-muted-foreground leading-relaxed tracking-wide cursor-pointer">I accept the Terms of Service and Privacy Policy, and confirm I am of legal age in my jurisdiction</Label>
            </div>
            {ageError && <p className="text-destructive text-xs tracking-wide">{ageError}</p>}
            <Button onClick={handleAgeVerify} disabled={!termsAccepted || !dobYear} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs py-6 font-sans">
              Verify & Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Onboarding phase
  const isLastStep = localStep >= totalSteps

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-lg space-y-6">
        {/* Progress dots */}
        <div className="flex justify-center gap-2">
          {Array.from({ length: totalSteps }).map((_, i) => (
            <div key={i} className={`w-2 h-2 transition-all duration-300 ${i < localStep ? 'bg-primary' : 'bg-muted'}`} />
          ))}
        </div>

        <Card className="border-border bg-card/80 backdrop-blur-sm shadow-lg">
          <CardHeader className="text-center pb-2">
            <CardTitle className="font-serif text-lg tracking-wide text-primary">Consent Manifesto</CardTitle>
            <p className="text-xs text-muted-foreground tracking-widest uppercase">Step {localStep} of {totalSteps}</p>
          </CardHeader>
          <Separator className="bg-border" />
          <CardContent className="pt-6 min-h-[200px]">
            {onboardingLoading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-3">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent animate-spin" />
                <p className="text-xs text-muted-foreground tracking-widest">Loading manifesto...</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-secondary/50 border border-border p-6">
                  <p className="text-sm text-foreground leading-relaxed tracking-wide whitespace-pre-wrap">{onboardingMessage || 'Welcome to X-plore. This is a space built on consent, respect, and authentic connection. Every interaction here begins with trust.'}</p>
                </div>
              </div>
            )}
          </CardContent>

          <div className="p-6 pt-0 space-y-4">
            {isLastStep && (
              <div className="flex items-start gap-3">
                <Checkbox id="consent" checked={consentChecked} onCheckedChange={(v) => setConsentChecked(v === true)} className="mt-1 border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary" />
                <Label htmlFor="consent" className="text-xs text-muted-foreground leading-relaxed tracking-wide cursor-pointer">I have read and understood the Consent Manifesto. I commit to respectful, consensual interactions within X-plore.</Label>
              </div>
            )}
            {isLastStep ? (
              <Button onClick={handleEnter} disabled={!consentChecked} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs py-6 font-sans">
                <FiCheck className="mr-2" /> Enter X-plore
              </Button>
            ) : (
              <Button onClick={handleNextStep} className="w-full bg-primary text-primary-foreground hover:bg-primary/90 tracking-widest uppercase text-xs py-6 font-sans">
                Continue <FiChevronRight className="ml-2" />
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}
