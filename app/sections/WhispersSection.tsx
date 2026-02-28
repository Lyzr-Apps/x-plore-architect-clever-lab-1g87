'use client'

import React, { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { FiSend, FiChevronLeft, FiFeather } from 'react-icons/fi'
import { HiSparkles } from 'react-icons/hi'

interface Message {
  id: string
  text: string
  sender: 'me' | 'them'
  time: string
}

interface Conversation {
  id: string
  name: string
  lastMessage: string
  time: string
  unread: number
  messages: Message[]
}

interface SilverTongueSuggestion {
  tone: string
  text: string
}

interface WhispersProps {
  sampleMode: boolean
  silverTongueLoading: boolean
  silverTongueSuggestions: SilverTongueSuggestion[]
  silverTongueUsesLeft: number
  onRequestSilverTongue: (context: string) => void
}

const MOCK_CONVERSATIONS: Conversation[] = [
  { id: 'c1', name: 'Valentina', lastMessage: 'That gallery opening sounds perfect...', time: '2m', unread: 2, messages: [
    { id: 'm1', text: 'I noticed you appreciate art in unconventional spaces', sender: 'me', time: '10:30 PM' },
    { id: 'm2', text: 'There is something magnetic about discovering beauty where you least expect it', sender: 'them', time: '10:32 PM' },
    { id: 'm3', text: 'I know a private gallery that opens after midnight. Interested?', sender: 'me', time: '10:35 PM' },
    { id: 'm4', text: 'That gallery opening sounds perfect...', sender: 'them', time: '10:36 PM' },
  ]},
  { id: 'c2', name: 'Marcus', lastMessage: 'The rooftop bar is exquisite after dark', time: '15m', unread: 0, messages: [
    { id: 'm1', text: 'Your architectural eye must love this city', sender: 'me', time: '9:00 PM' },
    { id: 'm2', text: 'Every skyline tells a story of ambition', sender: 'them', time: '9:05 PM' },
    { id: 'm3', text: 'The rooftop bar is exquisite after dark', sender: 'them', time: '9:10 PM' },
  ]},
  { id: 'c3', name: 'Selene', lastMessage: 'Movement is my language', time: '1h', unread: 1, messages: [
    { id: 'm1', text: 'Your energy on the dance floor was captivating', sender: 'me', time: '8:00 PM' },
    { id: 'm2', text: 'Movement is my language', sender: 'them', time: '8:15 PM' },
  ]},
  { id: 'c4', name: 'Kai', lastMessage: 'Let me capture your essence sometime', time: '2h', unread: 0, messages: [
    { id: 'm1', text: 'Your portfolio is stunning', sender: 'me', time: '7:00 PM' },
    { id: 'm2', text: 'Let me capture your essence sometime', sender: 'them', time: '7:30 PM' },
  ]},
  { id: 'c5', name: 'Aria', lastMessage: 'Words are just the beginning...', time: '3h', unread: 0, messages: [
    { id: 'm1', text: 'Your poetry speaks to something deeper', sender: 'me', time: '6:00 PM' },
    { id: 'm2', text: 'Words are just the beginning...', sender: 'them', time: '6:20 PM' },
  ]},
  { id: 'c6', name: 'Dante', lastMessage: 'Come hear the new set I produced', time: '5h', unread: 0, messages: [
    { id: 'm1', text: 'Your beats have incredible depth', sender: 'me', time: '4:00 PM' },
    { id: 'm2', text: 'Come hear the new set I produced', sender: 'them', time: '4:30 PM' },
  ]},
  { id: 'c7', name: 'Zara', lastMessage: 'Fashion is armor for the bold', time: '8h', unread: 0, messages: [
    { id: 'm1', text: 'Your designs defy convention beautifully', sender: 'me', time: '12:00 PM' },
    { id: 'm2', text: 'Fashion is armor for the bold', sender: 'them', time: '12:30 PM' },
  ]},
  { id: 'c8', name: 'Nova', lastMessage: 'Presence is the greatest gift', time: '1d', unread: 0, messages: [
    { id: 'm1', text: 'Your class was transformative', sender: 'me', time: 'Yesterday' },
    { id: 'm2', text: 'Presence is the greatest gift', sender: 'them', time: 'Yesterday' },
  ]},
]

export default function WhispersSection({ sampleMode, silverTongueLoading, silverTongueSuggestions, silverTongueUsesLeft, onRequestSilverTongue }: WhispersProps) {
  const [activeConvo, setActiveConvo] = useState<string | null>(null)
  const [messageInput, setMessageInput] = useState('')
  const [localMessages, setLocalMessages] = useState<Record<string, Message[]>>({})
  const [showSuggestions, setShowSuggestions] = useState(false)

  const conversations = sampleMode ? MOCK_CONVERSATIONS : []
  const currentConvo = conversations.find((c) => c.id === activeConvo)
  const allMessages = currentConvo ? [...currentConvo.messages, ...(Array.isArray(localMessages[currentConvo.id]) ? localMessages[currentConvo.id] : [])] : []

  const handleSend = () => {
    if (!messageInput.trim() || !activeConvo) return
    const newMsg: Message = { id: `local-${Date.now()}`, text: messageInput, sender: 'me', time: 'Now' }
    setLocalMessages((prev) => ({ ...prev, [activeConvo]: [...(Array.isArray(prev[activeConvo]) ? prev[activeConvo] : []), newMsg] }))
    setMessageInput('')
    setShowSuggestions(false)
  }

  const handleSilverTongue = () => {
    if (silverTongueUsesLeft <= 0) return
    const lastMsgs = allMessages.slice(-3).map((m) => `${m.sender === 'me' ? 'Me' : currentConvo?.name}: ${m.text}`).join('. ')
    onRequestSilverTongue(lastMsgs)
    setShowSuggestions(true)
  }

  const handleSelectSuggestion = (text: string) => {
    setMessageInput(text)
    setShowSuggestions(false)
  }

  // Conversation list view
  if (!activeConvo) {
    return (
      <div className="flex flex-col h-full">
        <div className="px-4 pt-4 pb-2">
          <h2 className="font-serif text-xl tracking-wide text-foreground">Whispers</h2>
        </div>
        <Separator className="bg-border" />
        <ScrollArea className="flex-1">
          {conversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <FiFeather className="text-muted-foreground" size={32} />
              <p className="text-sm text-muted-foreground tracking-wide">Enable Sample Data to view conversations</p>
            </div>
          ) : (
            <div>
              {conversations.map((convo) => (
                <button key={convo.id} onClick={() => setActiveConvo(convo.id)} className="w-full flex items-center gap-3 p-4 hover:bg-secondary/50 transition-colors border-b border-border text-left">
                  <div className="w-12 h-12 bg-secondary flex items-center justify-center flex-shrink-0">
                    <span className="font-serif text-lg text-muted-foreground">{convo.name[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="font-serif text-sm text-foreground tracking-wide">{convo.name}</span>
                      <span className="text-[10px] text-muted-foreground tracking-wider">{convo.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5 tracking-wide">{convo.lastMessage}</p>
                  </div>
                  {convo.unread > 0 && (
                    <Badge className="bg-primary text-primary-foreground text-[10px] min-w-[20px] h-5 flex items-center justify-center">{convo.unread}</Badge>
                  )}
                </button>
              ))}
            </div>
          )}
        </ScrollArea>
      </div>
    )
  }

  // Conversation thread view
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-4 py-3 border-b border-border">
        <Button variant="ghost" size="sm" onClick={() => { setActiveConvo(null); setShowSuggestions(false) }} className="text-muted-foreground hover:text-foreground p-1">
          <FiChevronLeft size={20} />
        </Button>
        <div className="w-8 h-8 bg-secondary flex items-center justify-center">
          <span className="font-serif text-sm text-muted-foreground">{currentConvo?.name?.[0] ?? '?'}</span>
        </div>
        <span className="font-serif text-sm text-foreground tracking-wide">{currentConvo?.name ?? ''}</span>
      </div>

      <ScrollArea className="flex-1 px-4 py-4">
        <div className="space-y-3">
          {allMessages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.sender === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[75%] px-4 py-2.5 ${msg.sender === 'me' ? 'bg-primary/15 border border-primary/20' : 'bg-secondary border border-border'}`}>
                <p className="text-sm text-foreground tracking-wide leading-relaxed">{msg.text}</p>
                <p className="text-[10px] text-muted-foreground mt-1 tracking-wider">{msg.time}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      {/* Silver Tongue suggestions */}
      {showSuggestions && (
        <div className="px-4 py-3 border-t border-border bg-secondary/30">
          <div className="flex items-center gap-2 mb-2">
            <HiSparkles className="text-primary" size={14} />
            <span className="text-xs text-primary tracking-widest uppercase">Silver Tongue</span>
          </div>
          {silverTongueLoading ? (
            <div className="flex items-center gap-2 py-4 justify-center">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent animate-spin" />
              <span className="text-xs text-muted-foreground tracking-wide">Crafting suggestions...</span>
            </div>
          ) : (
            <div className="space-y-2">
              {silverTongueSuggestions.map((s, i) => (
                <button key={i} onClick={() => handleSelectSuggestion(s.text)} className="w-full text-left p-3 bg-card border border-border hover:border-primary/30 transition-colors">
                  <Badge variant="outline" className="text-[10px] tracking-wider mb-1 border-primary/30 text-primary">{s.tone}</Badge>
                  <p className="text-xs text-foreground tracking-wide leading-relaxed">{s.text}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Composition bar */}
      <div className="px-4 py-3 border-t border-border bg-card">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleSilverTongue} disabled={silverTongueUsesLeft <= 0 || silverTongueLoading} className="text-primary hover:text-primary/80 p-2 relative" title="Silver Tongue">
            <FiFeather size={18} />
            {silverTongueUsesLeft > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-[9px] w-4 h-4 flex items-center justify-center">{silverTongueUsesLeft}</span>
            )}
          </Button>
          <Input value={messageInput} onChange={(e) => setMessageInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Write a whisper..." className="bg-secondary border-border text-foreground text-sm placeholder:text-muted-foreground flex-1" />
          <Button onClick={handleSend} disabled={!messageInput.trim()} size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 p-2">
            <FiSend size={16} />
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-1 tracking-wider text-center">{silverTongueUsesLeft}/3 Silver Tongue suggestions remaining today</p>
      </div>
    </div>
  )
}
