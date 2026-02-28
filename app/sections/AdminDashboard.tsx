'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Label } from '@/components/ui/label'
import { FiUsers, FiShield, FiStar, FiDollarSign, FiZap, FiActivity, FiSettings, FiChevronLeft, FiSearch, FiAlertTriangle, FiFile } from 'react-icons/fi'
import { getDocuments, uploadAndTrainDocument, deleteDocuments } from '@/lib/ragKnowledgeBase'

const RAG_ID = '69a2d61ff572c99c0ffbf62f'

type AdminTab = 'users' | 'moderation' | 'founders' | 'revenue' | 'features' | 'health' | 'config' | 'knowledge'

const MOCK_USERS = [
  { id: '1', name: 'Valentina R.', email: 'val@email.com', status: 'Active', goWild: true, joined: '2024-01-15' },
  { id: '2', name: 'Marcus T.', email: 'marc@email.com', status: 'Active', goWild: false, joined: '2024-02-03' },
  { id: '3', name: 'Selene K.', email: 'sel@email.com', status: 'Suspended', goWild: true, joined: '2024-01-22' },
  { id: '4', name: 'Kai N.', email: 'kai@email.com', status: 'Active', goWild: true, joined: '2024-03-01' },
  { id: '5', name: 'Isabelle D.', email: 'isa@email.com', status: 'Review', goWild: false, joined: '2024-02-14' },
]

const MOCK_MODERATION = [
  { id: 'r1', reporter: 'Aria P.', reported: 'Unknown User #42', reason: 'Inappropriate content', status: 'Pending', time: '2h ago' },
  { id: 'r2', reporter: 'Leo M.', reported: 'Suspended Acct', reason: 'Harassment', status: 'Reviewed', time: '5h ago' },
  { id: 'r3', reporter: 'Nova S.', reported: 'New User #88', reason: 'Fake profile', status: 'Pending', time: '1d ago' },
]

interface AdminProps {
  onBack: () => void
}

export default function AdminDashboard({ onBack }: AdminProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('users')
  const [searchQuery, setSearchQuery] = useState('')
  const [kbDocs, setKbDocs] = useState<Array<{ fileName: string; status?: string }>>([])
  const [kbLoading, setKbLoading] = useState(false)
  const [kbMsg, setKbMsg] = useState('')
  const [uploadFile, setUploadFile] = useState<File | null>(null)

  const sidebarItems: { key: AdminTab; label: string; icon: React.ReactNode }[] = [
    { key: 'users', label: 'Users', icon: <FiUsers size={16} /> },
    { key: 'moderation', label: 'Moderation', icon: <FiShield size={16} /> },
    { key: 'founders', label: 'Founders', icon: <FiStar size={16} /> },
    { key: 'revenue', label: 'Revenue', icon: <FiDollarSign size={16} /> },
    { key: 'features', label: 'Features', icon: <FiZap size={16} /> },
    { key: 'health', label: 'Health', icon: <FiActivity size={16} /> },
    { key: 'config', label: 'Config', icon: <FiSettings size={16} /> },
    { key: 'knowledge', label: 'Knowledge Base', icon: <FiFile size={16} /> },
  ]

  const fetchKBDocs = async () => {
    setKbLoading(true)
    setKbMsg('')
    const res = await getDocuments(RAG_ID)
    if (res.success && Array.isArray(res.documents)) {
      setKbDocs(res.documents.map((d) => ({ fileName: d.fileName, status: d.status })))
    } else {
      setKbMsg(res.error || 'Failed to load documents')
    }
    setKbLoading(false)
  }

  const handleKBUpload = async () => {
    if (!uploadFile) return
    setKbLoading(true)
    setKbMsg('')
    const res = await uploadAndTrainDocument(RAG_ID, uploadFile)
    if (res.success) {
      setKbMsg('Document uploaded and training started')
      setUploadFile(null)
      await fetchKBDocs()
    } else {
      setKbMsg(res.error || 'Upload failed')
    }
    setKbLoading(false)
  }

  const handleKBDelete = async (fileName: string) => {
    setKbLoading(true)
    const res = await deleteDocuments(RAG_ID, [fileName])
    if (res.success) {
      setKbDocs((prev) => prev.filter((d) => d.fileName !== fileName))
      setKbMsg('Document deleted')
    } else {
      setKbMsg(res.error || 'Delete failed')
    }
    setKbLoading(false)
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'users':
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="relative flex-1">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={14} />
                <Input placeholder="Search users..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 bg-secondary border-border text-sm" />
              </div>
            </div>
            <div className="space-y-2">
              {MOCK_USERS.filter((u) => u.name.toLowerCase().includes(searchQuery.toLowerCase()) || u.email.toLowerCase().includes(searchQuery.toLowerCase())).map((user) => (
                <Card key={user.id} className="bg-card border-border">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-secondary flex items-center justify-center">
                        <span className="font-serif text-sm text-muted-foreground">{user.name[0]}</span>
                      </div>
                      <div>
                        <p className="text-sm text-foreground tracking-wide">{user.name}</p>
                        <p className="text-xs text-muted-foreground tracking-wide">{user.email}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {user.goWild && <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px]">Go Wild</Badge>}
                      <Badge variant="outline" className={`text-[10px] ${user.status === 'Active' ? 'border-green-600/30 text-green-400' : user.status === 'Suspended' ? 'border-destructive/30 text-destructive' : 'border-yellow-600/30 text-yellow-400'}`}>{user.status}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )
      case 'moderation':
        return (
          <div className="space-y-4">
            <h3 className="font-serif text-base tracking-wide text-foreground">Moderation Queue</h3>
            {MOCK_MODERATION.map((item) => (
              <Card key={item.id} className="bg-card border-border">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="text-sm text-foreground tracking-wide"><FiAlertTriangle className="inline mr-1 text-yellow-400" size={12} />{item.reason}</p>
                      <p className="text-xs text-muted-foreground tracking-wide mt-1">Reported by {item.reporter} | Against {item.reported}</p>
                    </div>
                    <Badge variant="outline" className={`text-[10px] ${item.status === 'Pending' ? 'border-yellow-600/30 text-yellow-400' : 'border-green-600/30 text-green-400'}`}>{item.status}</Badge>
                  </div>
                  <p className="text-[10px] text-muted-foreground tracking-wider">{item.time}</p>
                  {item.status === 'Pending' && (
                    <div className="flex gap-2 mt-3">
                      <Button size="sm" variant="outline" className="text-xs border-border">Dismiss</Button>
                      <Button size="sm" className="text-xs bg-destructive text-destructive-foreground">Take Action</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )
      case 'founders':
        return (
          <div className="space-y-6">
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="font-serif text-base tracking-wide">Founders Program</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground tracking-wide">Enrolled</span>
                  <span className="text-primary tracking-wide">12,847 / 100,000</span>
                </div>
                <Progress value={12.8} className="h-2 bg-secondary" />
                <p className="text-xs text-muted-foreground tracking-wide">12.8% toward Founders cap</p>
              </CardContent>
            </Card>
            <div className="grid grid-cols-2 gap-3">
              <Card className="bg-card border-border"><CardContent className="p-4 text-center"><p className="text-2xl font-serif text-primary">847</p><p className="text-xs text-muted-foreground tracking-wider mt-1">This Week</p></CardContent></Card>
              <Card className="bg-card border-border"><CardContent className="p-4 text-center"><p className="text-2xl font-serif text-primary">94%</p><p className="text-xs text-muted-foreground tracking-wider mt-1">Retention</p></CardContent></Card>
            </div>
          </div>
        )
      case 'revenue':
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <Card className="bg-card border-border"><CardContent className="p-4 text-center"><p className="text-lg font-serif text-primary">$192K</p><p className="text-[10px] text-muted-foreground tracking-wider mt-1">Go Wild Subs</p></CardContent></Card>
              <Card className="bg-card border-border"><CardContent className="p-4 text-center"><p className="text-lg font-serif text-primary">$47K</p><p className="text-[10px] text-muted-foreground tracking-wider mt-1">Touch Rituals</p></CardContent></Card>
              <Card className="bg-card border-border"><CardContent className="p-4 text-center"><p className="text-lg font-serif text-primary">$239K</p><p className="text-[10px] text-muted-foreground tracking-wider mt-1">Total MRR</p></CardContent></Card>
            </div>
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="font-serif text-sm tracking-wide">Monthly Trend</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-end gap-1 h-32">
                  {[45, 52, 58, 67, 73, 81, 89, 95, 102, 118, 134, 145].map((v, i) => (
                    <div key={i} className="flex-1 bg-primary/30 hover:bg-primary/50 transition-colors relative" style={{ height: `${(v / 145) * 100}%` }}>
                      {i === 11 && <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-[9px] text-primary tracking-wider">${v}K</span>}
                    </div>
                  ))}
                </div>
                <div className="flex justify-between mt-2">
                  <span className="text-[9px] text-muted-foreground tracking-wider">Jan</span>
                  <span className="text-[9px] text-muted-foreground tracking-wider">Dec</span>
                </div>
              </CardContent>
            </Card>
          </div>
        )
      case 'features':
        return (
          <div className="grid grid-cols-2 gap-3">
            {[
              { name: 'Silver Tongue', uses: '24,521', growth: '+18%' },
              { name: 'Get Wet', uses: '8,392', growth: '+32%' },
              { name: 'Dirty Secrets', uses: '15,847', growth: '+9%' },
              { name: 'Dark Desires', uses: '11,203', growth: '+14%' },
              { name: 'Touch Ritual', uses: '6,712', growth: '+22%' },
              { name: 'Deja Vu', uses: '3,891', growth: '+5%' },
            ].map((f) => (
              <Card key={f.name} className="bg-card border-border">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground tracking-wider uppercase">{f.name}</p>
                  <p className="text-lg font-serif text-foreground mt-1">{f.uses}</p>
                  <p className="text-xs text-green-400 tracking-wide">{f.growth}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      case 'health':
        return (
          <div className="space-y-3">
            {[
              { name: 'API Gateway', status: 'healthy', latency: '23ms' },
              { name: 'Essence Agent', status: 'healthy', latency: '145ms' },
              { name: 'Indulgence Agent', status: 'healthy', latency: '132ms' },
              { name: 'Matching Engine', status: 'degraded', latency: '890ms' },
              { name: 'Media CDN', status: 'healthy', latency: '12ms' },
              { name: 'WebSocket Server', status: 'healthy', latency: '8ms' },
            ].map((s) => (
              <Card key={s.name} className="bg-card border-border">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-2.5 h-2.5 ${s.status === 'healthy' ? 'bg-green-500' : s.status === 'degraded' ? 'bg-yellow-500' : 'bg-red-500'}`} />
                    <span className="text-sm text-foreground tracking-wide">{s.name}</span>
                  </div>
                  <span className="text-xs text-muted-foreground tracking-wider">{s.latency}</span>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      case 'config':
        return (
          <div className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="font-serif text-sm tracking-wide">Pricing Configuration</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                {[
                  { label: 'Go Wild Monthly', value: '$14.99' },
                  { label: 'Touch Ritual Fee', value: '$2.99' },
                  { label: 'Silver Tongue Daily Limit', value: '3' },
                ].map((c) => (
                  <div key={c.label} className="flex items-center justify-between">
                    <Label className="text-xs text-muted-foreground tracking-wide">{c.label}</Label>
                    <Input value={c.value} readOnly className="w-24 text-sm text-right bg-secondary border-border" />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        )
      case 'knowledge':
        return (
          <div className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader><CardTitle className="font-serif text-sm tracking-wide">Knowledge Base Management</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-2">
                  <Button onClick={fetchKBDocs} disabled={kbLoading} size="sm" variant="outline" className="text-xs border-border">
                    {kbLoading ? 'Loading...' : 'Refresh Documents'}
                  </Button>
                </div>
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground tracking-wide">Upload Document (PDF, DOCX, TXT)</Label>
                  <div className="flex gap-2">
                    <Input type="file" accept=".pdf,.docx,.txt" onChange={(e) => setUploadFile(e.target.files?.[0] || null)} className="bg-secondary border-border text-xs flex-1" />
                    <Button onClick={handleKBUpload} disabled={!uploadFile || kbLoading} size="sm" className="bg-primary text-primary-foreground text-xs">Upload</Button>
                  </div>
                </div>
                {kbMsg && <p className="text-xs text-muted-foreground tracking-wide">{kbMsg}</p>}
                {kbDocs.length > 0 && (
                  <div className="space-y-2">
                    {kbDocs.map((doc, i) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-secondary border border-border">
                        <div className="flex items-center gap-2">
                          <FiFile size={14} className="text-muted-foreground" />
                          <span className="text-xs text-foreground tracking-wide">{doc.fileName}</span>
                          {doc.status && <Badge variant="outline" className="text-[9px] border-border">{doc.status}</Badge>}
                        </div>
                        <Button onClick={() => handleKBDelete(doc.fileName)} size="sm" variant="ghost" className="text-destructive text-xs h-6 px-2">Delete</Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-56 border-r border-border bg-card flex-shrink-0 flex flex-col">
        <div className="p-4 border-b border-border">
          <Button variant="ghost" size="sm" onClick={onBack} className="text-muted-foreground hover:text-foreground text-xs tracking-wider mb-2 -ml-2">
            <FiChevronLeft size={14} className="mr-1" /> Back to App
          </Button>
          <h2 className="font-serif text-lg tracking-wide text-foreground">Admin</h2>
        </div>
        <ScrollArea className="flex-1">
          <div className="p-2 space-y-1">
            {sidebarItems.map((item) => (
              <button key={item.key} onClick={() => setActiveTab(item.key)} className={`w-full flex items-center gap-3 px-3 py-2.5 text-xs tracking-wider transition-colors ${activeTab === item.key ? 'bg-primary/10 text-primary border-l-2 border-primary' : 'text-muted-foreground hover:text-foreground hover:bg-secondary/50'}`}>
                {item.icon}
                {item.label}
              </button>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <div className="p-4 border-b border-border">
          <h3 className="font-serif text-base tracking-wide text-foreground capitalize">{activeTab === 'knowledge' ? 'Knowledge Base' : activeTab}</h3>
        </div>
        <ScrollArea className="flex-1 p-4">
          {renderContent()}
        </ScrollArea>
      </div>
    </div>
  )
}
