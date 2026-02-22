'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { cn, generateUUID } from '@/lib/utils'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Skeleton } from '@/components/ui/skeleton'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  FiFileText,
  FiDownload,
  FiClock,
  FiDollarSign,
  FiChevronDown,
  FiChevronRight,
  FiSearch,
  FiArrowLeft,
  FiCheckCircle,
  FiAlertCircle,
  FiCalendar,
  FiUsers,
  FiBriefcase,
  FiTarget,
  FiList,
  FiFile,
  FiLoader,
  FiFilePlus,
  FiBookOpen,
  FiLayers,
  FiShield,
  FiActivity,
  FiTrash2,
  FiExternalLink,
} from 'react-icons/fi'

// ─── CONSTANTS ───────────────────────────────────────────────────────
const AGENT_ID = '699b4d4e99a581580fa602fa'

const INDUSTRIES = [
  'Technology', 'Healthcare', 'Finance', 'Manufacturing',
  'Retail', 'Education', 'Real Estate', 'Legal', 'Consulting', 'Other',
]

const COMPANY_SIZES = ['SMB', 'Mid-Market', 'Enterprise']

const DEAL_TYPES = ['New Business', 'Upsell', 'Renewal']

const DEAL_STAGES = ['Discovery', 'Qualification', 'Proposal', 'Negotiation']

// ─── TYPES ───────────────────────────────────────────────────────────
interface Deliverable {
  item: string
  description: string
  phase: string
}

interface LineItem {
  item: string
  description: string
  quantity: number
  unit_price: number
  subtotal: number
}

interface TimelinePhase {
  phase_name: string
  duration: string
  milestones: string[]
  start_offset: string
}

interface TermsCondition {
  section: string
  content: string
}

interface ProposalData {
  proposal_title: string
  client_name: string
  date: string
  executive_summary: string
  value_proposition: string
  company_introduction: string
  scope_summary: string
  deliverables: Deliverable[]
  assumptions: string[]
  exclusions: string[]
  line_items: LineItem[]
  subtotal: number
  discount_percentage: number
  discount_amount: number
  total: number
  currency: string
  timeline_phases: TimelinePhase[]
  terms_and_conditions: TermsCondition[]
}

interface FormData {
  companyName: string
  contactName: string
  industry: string
  companySize: string
  dealType: string
  productService: string
  budgetMin: string
  budgetMax: string
  dealStage: string
  painPoints: string
  keyRequirements: string
  specialConsiderations: string
}

interface HistoryItem {
  id: string
  pdf_url: string | null
  formData: FormData
  created_at: string
  proposal_title: string
  client_name: string
  date: string
  executive_summary: string
  value_proposition: string
  company_introduction: string
  scope_summary: string
  deliverables: Deliverable[]
  assumptions: string[]
  exclusions: string[]
  line_items: LineItem[]
  subtotal: number
  discount_percentage: number
  discount_amount: number
  total: number
  currency: string
  timeline_phases: TimelinePhase[]
  terms_and_conditions: TermsCondition[]
}

// ─── SAMPLE DATA ─────────────────────────────────────────────────────
const SAMPLE_FORM: FormData = {
  companyName: 'Meridian Technologies',
  contactName: 'Sarah Chen',
  industry: 'Technology',
  companySize: 'Mid-Market',
  dealType: 'New Business',
  productService: 'Enterprise Cloud Migration & DevOps Transformation',
  budgetMin: '150000',
  budgetMax: '350000',
  dealStage: 'Proposal',
  painPoints: 'Legacy on-prem infrastructure causing frequent outages, slow deployment cycles averaging 3 weeks, difficulty scaling during peak demand periods, and rising maintenance costs.',
  keyRequirements: 'Full cloud migration to AWS with zero-downtime cutover, CI/CD pipeline implementation, containerization of existing services, infrastructure-as-code setup, 24/7 monitoring and alerting, and staff training program.',
  specialConsiderations: 'Must maintain PCI-DSS compliance throughout migration. Prefer phased approach to minimize risk. Key stakeholder review gates required at each milestone.',
}

const SAMPLE_PROPOSAL: ProposalData = {
  proposal_title: 'Enterprise Cloud Migration & DevOps Transformation Proposal',
  client_name: 'Meridian Technologies',
  date: 'February 22, 2026',
  executive_summary: 'We are pleased to present this comprehensive proposal for Meridian Technologies\' enterprise cloud migration and DevOps transformation initiative. Our solution addresses your critical infrastructure challenges including frequent outages, extended deployment cycles, and escalating maintenance costs. Through a phased migration to AWS with zero-downtime cutover, we will modernize your technology stack while maintaining PCI-DSS compliance throughout the transition.',
  value_proposition: 'Our approach delivers measurable business outcomes: **90% reduction** in deployment time from 3 weeks to under 2 days, **99.99% uptime** through redundant cloud architecture, **40% reduction** in infrastructure costs through right-sizing and auto-scaling, and a **future-proof platform** enabling rapid innovation and market responsiveness.',
  company_introduction: 'With over 15 years of experience delivering enterprise cloud solutions, our team of certified AWS architects and DevOps engineers has successfully completed 200+ cloud migrations across regulated industries. Our methodology is battle-tested, compliance-aware, and designed for minimal disruption to ongoing business operations.',
  scope_summary: 'This engagement encompasses a full-spectrum cloud migration and DevOps transformation, delivered in four strategic phases over 24 weeks. The scope includes infrastructure assessment, architecture design, migration execution, CI/CD implementation, containerization, monitoring setup, and comprehensive staff training.',
  deliverables: [
    { item: 'Cloud Architecture Design', description: 'Complete AWS architecture blueprint with security controls, network topology, and compliance mapping', phase: 'Phase 1' },
    { item: 'Migration Runbook', description: 'Detailed migration plan with rollback procedures, testing protocols, and cutover schedules', phase: 'Phase 1' },
    { item: 'Infrastructure-as-Code Templates', description: 'Terraform modules for all infrastructure components with version control', phase: 'Phase 2' },
    { item: 'CI/CD Pipeline', description: 'Automated build, test, and deployment pipelines using GitHub Actions and ArgoCD', phase: 'Phase 2' },
    { item: 'Containerized Services', description: 'Docker containerization of all microservices with Kubernetes orchestration', phase: 'Phase 3' },
    { item: 'Monitoring Dashboard', description: '24/7 monitoring with Datadog including custom alerts, SLOs, and incident runbooks', phase: 'Phase 3' },
    { item: 'Training Program', description: '40-hour hands-on training program for engineering and operations teams', phase: 'Phase 4' },
    { item: 'Documentation Package', description: 'Complete operational documentation, architecture decision records, and runbooks', phase: 'Phase 4' },
  ],
  assumptions: [
    'Client will provide dedicated technical liaison for daily standups',
    'Existing application source code is accessible and version-controlled',
    'AWS account with appropriate organizational policies is provisioned',
    'VPN connectivity between on-premises and cloud environments is available',
    'Stakeholder review gates will be completed within 5 business days',
  ],
  exclusions: [
    'Application code refactoring beyond containerization requirements',
    'Third-party software license procurement',
    'Hardware decommissioning and disposal',
    'End-user training beyond the operations team',
  ],
  line_items: [
    { item: 'Discovery & Architecture Design', description: 'Assessment, planning, and architecture blueprint', quantity: 1, unit_price: 45000, subtotal: 45000 },
    { item: 'Infrastructure-as-Code & CI/CD', description: 'Terraform, GitHub Actions, ArgoCD setup', quantity: 1, unit_price: 65000, subtotal: 65000 },
    { item: 'Migration Execution', description: 'Phased migration with zero-downtime cutover', quantity: 1, unit_price: 95000, subtotal: 95000 },
    { item: 'Containerization & Orchestration', description: 'Docker + Kubernetes implementation', quantity: 1, unit_price: 55000, subtotal: 55000 },
    { item: 'Monitoring & Observability', description: 'Datadog setup, dashboards, alerting', quantity: 1, unit_price: 25000, subtotal: 25000 },
    { item: 'Training & Knowledge Transfer', description: '40-hour program for engineering team', quantity: 1, unit_price: 15000, subtotal: 15000 },
  ],
  subtotal: 300000,
  discount_percentage: 5,
  discount_amount: 15000,
  total: 285000,
  currency: 'USD',
  timeline_phases: [
    { phase_name: 'Discovery & Design', duration: '4 weeks', milestones: ['Infrastructure assessment complete', 'Architecture blueprint approved', 'Migration runbook signed off'], start_offset: 'Week 1' },
    { phase_name: 'Foundation & Automation', duration: '6 weeks', milestones: ['IaC templates deployed', 'CI/CD pipelines operational', 'Staging environment ready'], start_offset: 'Week 5' },
    { phase_name: 'Migration & Containerization', duration: '10 weeks', milestones: ['First service migrated', 'All services containerized', 'Production cutover complete', 'Monitoring dashboards live'], start_offset: 'Week 11' },
    { phase_name: 'Optimization & Training', duration: '4 weeks', milestones: ['Performance optimization complete', 'Training program delivered', 'Documentation handover', 'Project closure'], start_offset: 'Week 21' },
  ],
  terms_and_conditions: [
    { section: 'Payment Terms', content: 'Payment is structured in four milestones: 25% upon contract signing, 25% at Phase 2 kickoff, 25% upon production cutover, and 25% upon project closure and acceptance.' },
    { section: 'Change Management', content: 'Changes to scope will be evaluated through a formal change request process. Approved changes may impact timeline and budget, which will be documented in a change order.' },
    { section: 'Confidentiality', content: 'Both parties agree to maintain strict confidentiality of all proprietary information shared during this engagement. NDA terms remain in effect for 24 months post-engagement.' },
    { section: 'Warranty', content: 'A 90-day warranty period begins upon project closure, covering defects in delivered work. Support during warranty is provided during business hours.' },
  ],
}

const SAMPLE_HISTORY: HistoryItem[] = [
  {
    id: 'sample-1',
    pdf_url: null,
    formData: SAMPLE_FORM,
    created_at: '2026-02-20T14:30:00Z',
    ...SAMPLE_PROPOSAL,
  },
  {
    id: 'sample-2',
    pdf_url: null,
    formData: { ...SAMPLE_FORM, companyName: 'Apex Financial Group', contactName: 'James Rivera', industry: 'Finance', dealType: 'Upsell', productService: 'Data Analytics Platform Upgrade', budgetMin: '80000', budgetMax: '150000', dealStage: 'Negotiation', painPoints: 'Current analytics platform cannot handle real-time data processing.', keyRequirements: 'Real-time streaming analytics, executive dashboards, predictive models.', specialConsiderations: 'SOC 2 compliance required.' },
    created_at: '2026-02-18T09:15:00Z',
    proposal_title: 'Data Analytics Platform Upgrade Proposal',
    client_name: 'Apex Financial Group',
    date: 'February 18, 2026',
    executive_summary: 'A comprehensive upgrade to your data analytics platform enabling real-time insights and predictive capabilities.',
    value_proposition: 'Transform your decision-making with real-time data processing, reducing insight latency from hours to seconds.',
    company_introduction: 'Leaders in enterprise data solutions with deep expertise in financial services compliance requirements.',
    scope_summary: 'Platform upgrade encompassing real-time streaming, dashboard development, and predictive modeling.',
    deliverables: [{ item: 'Streaming Platform', description: 'Real-time data streaming infrastructure', phase: 'Phase 1' }],
    assumptions: ['Existing data sources remain accessible'],
    exclusions: ['Historical data migration beyond 2 years'],
    line_items: [{ item: 'Analytics Platform Upgrade', description: 'Full platform modernization', quantity: 1, unit_price: 120000, subtotal: 120000 }],
    subtotal: 120000,
    discount_percentage: 0,
    discount_amount: 0,
    total: 120000,
    currency: 'USD',
    timeline_phases: [{ phase_name: 'Implementation', duration: '12 weeks', milestones: ['Platform deployed', 'Dashboards live'], start_offset: 'Week 1' }],
    terms_and_conditions: [{ section: 'Payment', content: 'Net 30 payment terms apply.' }],
  },
  {
    id: 'sample-3',
    pdf_url: null,
    formData: { ...SAMPLE_FORM, companyName: 'Greenfield Healthcare', contactName: 'Dr. Emily Park', industry: 'Healthcare', dealType: 'New Business', productService: 'HIPAA-Compliant Patient Portal', budgetMin: '200000', budgetMax: '400000', dealStage: 'Discovery', painPoints: 'No digital patient engagement platform, manual appointment scheduling.', keyRequirements: 'Patient portal, telehealth integration, secure messaging, appointment scheduling.', specialConsiderations: 'HIPAA compliance is non-negotiable.' },
    created_at: '2026-02-15T16:45:00Z',
    proposal_title: 'HIPAA-Compliant Patient Portal Development Proposal',
    client_name: 'Greenfield Healthcare',
    date: 'February 15, 2026',
    executive_summary: 'A secure, HIPAA-compliant patient portal to transform digital patient engagement.',
    value_proposition: 'Reduce administrative overhead by 60% while dramatically improving patient satisfaction scores.',
    company_introduction: 'Specialists in healthcare technology with certified HIPAA compliance expertise.',
    scope_summary: 'End-to-end patient portal development including telehealth, messaging, and scheduling.',
    deliverables: [{ item: 'Patient Portal', description: 'Full-featured web and mobile portal', phase: 'Phase 1' }],
    assumptions: ['EHR integration APIs are available'],
    exclusions: ['EHR system modifications'],
    line_items: [{ item: 'Portal Development', description: 'Complete portal build and deployment', quantity: 1, unit_price: 280000, subtotal: 280000 }],
    subtotal: 280000,
    discount_percentage: 3,
    discount_amount: 8400,
    total: 271600,
    currency: 'USD',
    timeline_phases: [{ phase_name: 'Development', duration: '20 weeks', milestones: ['MVP launch', 'Full release'], start_offset: 'Week 1' }],
    terms_and_conditions: [{ section: 'Compliance', content: 'All deliverables will meet HIPAA security and privacy requirements.' }],
  },
]

// ─── INITIAL FORM STATE ──────────────────────────────────────────────
const EMPTY_FORM: FormData = {
  companyName: '',
  contactName: '',
  industry: '',
  companySize: '',
  dealType: '',
  productService: '',
  budgetMin: '',
  budgetMax: '',
  dealStage: '',
  painPoints: '',
  keyRequirements: '',
  specialConsiderations: '',
}

// ─── HELPERS ─────────────────────────────────────────────────────────
function formatCurrency(amount: number, currency: string = 'USD') {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency }).format(amount)
}

function formatDate(isoString: string) {
  try {
    return new Date(isoString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return isoString
  }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return (
            <h4 key={i} className="font-semibold text-sm mt-3 mb-1">
              {line.slice(4)}
            </h4>
          )
        if (line.startsWith('## '))
          return (
            <h3 key={i} className="font-semibold text-base mt-3 mb-1">
              {line.slice(3)}
            </h3>
          )
        if (line.startsWith('# '))
          return (
            <h2 key={i} className="font-bold text-lg mt-4 mb-2">
              {line.slice(2)}
            </h2>
          )
        if (line.startsWith('- ') || line.startsWith('* '))
          return (
            <li key={i} className="ml-4 list-disc text-sm leading-relaxed">
              {formatInline(line.slice(2))}
            </li>
          )
        if (/^\d+\.\s/.test(line))
          return (
            <li key={i} className="ml-4 list-decimal text-sm leading-relaxed">
              {formatInline(line.replace(/^\d+\.\s/, ''))}
            </li>
          )
        if (!line.trim()) return <div key={i} className="h-1" />
        return (
          <p key={i} className="text-sm leading-relaxed">
            {formatInline(line)}
          </p>
        )
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <strong key={i} className="font-semibold">
        {part}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  )
}

// ─── ERROR BOUNDARY ──────────────────────────────────────────────────
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button
              onClick={() => this.setState({ hasError: false, error: '' })}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm"
            >
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── COLLAPSIBLE PROPOSAL SECTION ────────────────────────────────────
function ProposalSection({
  title,
  icon,
  defaultOpen = false,
  children,
}: {
  title: string
  icon: React.ReactNode
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger asChild>
        <button className="flex items-center justify-between w-full py-3 px-4 rounded-lg hover:bg-secondary/50 transition-colors duration-200 group text-left">
          <div className="flex items-center gap-3">
            <span className="text-primary">{icon}</span>
            <h3 className="font-serif text-base font-semibold tracking-wide">{title}</h3>
          </div>
          {open ? (
            <FiChevronDown className="h-4 w-4 text-muted-foreground transition-transform duration-200" />
          ) : (
            <FiChevronRight className="h-4 w-4 text-muted-foreground transition-transform duration-200" />
          )}
        </button>
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="px-4 pb-4 pt-1">{children}</div>
      </CollapsibleContent>
    </Collapsible>
  )
}

// ─── LOADING SKELETON ────────────────────────────────────────────────
function ProposalSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center gap-3 mb-6">
        <FiLoader className="h-5 w-5 text-primary animate-spin" />
        <p className="text-sm font-medium text-primary tracking-wide">Crafting your proposal...</p>
      </div>
      <div className="space-y-4">
        <Skeleton className="h-8 w-3/4 bg-muted" />
        <Skeleton className="h-4 w-1/2 bg-muted" />
      </div>
      <Separator className="bg-border/30" />
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="space-y-3">
          <Skeleton className="h-6 w-1/3 bg-muted" />
          <Skeleton className="h-4 w-full bg-muted" />
          <Skeleton className="h-4 w-5/6 bg-muted" />
          <Skeleton className="h-4 w-2/3 bg-muted" />
        </div>
      ))}
    </div>
  )
}

// ─── PROPOSAL PREVIEW ────────────────────────────────────────────────
function ProposalPreview({
  proposal,
  pdfUrl,
}: {
  proposal: ProposalData
  pdfUrl: string | null
}) {
  const deliverables = Array.isArray(proposal?.deliverables) ? proposal.deliverables : []
  const assumptions = Array.isArray(proposal?.assumptions) ? proposal.assumptions : []
  const exclusions = Array.isArray(proposal?.exclusions) ? proposal.exclusions : []
  const lineItems = Array.isArray(proposal?.line_items) ? proposal.line_items : []
  const timelinePhases = Array.isArray(proposal?.timeline_phases) ? proposal.timeline_phases : []
  const termsConditions = Array.isArray(proposal?.terms_and_conditions) ? proposal.terms_and_conditions : []

  return (
    <div className="space-y-1">
      {/* Header */}
      <div className="px-6 pt-6 pb-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-serif text-2xl font-semibold tracking-wide text-foreground leading-tight">
              {proposal?.proposal_title ?? 'Untitled Proposal'}
            </h2>
            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <FiUsers className="h-3.5 w-3.5" />
                {proposal?.client_name ?? ''}
              </span>
              <span className="flex items-center gap-1.5">
                <FiCalendar className="h-3.5 w-3.5" />
                {proposal?.date ?? ''}
              </span>
            </div>
          </div>
          {pdfUrl && (
            <Button
              variant="outline"
              size="sm"
              className="flex items-center gap-2 border-primary/30 hover:bg-primary/10"
              onClick={() => window.open(pdfUrl, '_blank')}
            >
              <FiDownload className="h-4 w-4" />
              Download PDF
            </Button>
          )}
        </div>
      </div>

      <Separator className="bg-border/30" />

      {/* Sections */}
      <div className="divide-y divide-border/20">
        {/* Executive Summary */}
        <ProposalSection title="Executive Summary" icon={<FiBookOpen className="h-4 w-4" />} defaultOpen={true}>
          {renderMarkdown(proposal?.executive_summary ?? '')}
        </ProposalSection>

        {/* Value Proposition */}
        <ProposalSection title="Value Proposition" icon={<FiTarget className="h-4 w-4" />}>
          {renderMarkdown(proposal?.value_proposition ?? '')}
        </ProposalSection>

        {/* Company Introduction */}
        <ProposalSection title="Company Introduction" icon={<FiBriefcase className="h-4 w-4" />}>
          {renderMarkdown(proposal?.company_introduction ?? '')}
        </ProposalSection>

        {/* Scope of Work */}
        <ProposalSection title="Scope of Work" icon={<FiLayers className="h-4 w-4" />}>
          <div className="space-y-5">
            {/* Scope Summary */}
            {proposal?.scope_summary && (
              <div>{renderMarkdown(proposal.scope_summary)}</div>
            )}

            {/* Deliverables Table */}
            {deliverables.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm mb-2 text-foreground">Deliverables</h4>
                <div className="rounded-lg border border-border/30 overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-secondary/40">
                        <TableHead className="font-semibold text-xs">Item</TableHead>
                        <TableHead className="font-semibold text-xs">Description</TableHead>
                        <TableHead className="font-semibold text-xs">Phase</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {deliverables.map((d, i) => (
                        <TableRow key={i} className="hover:bg-secondary/20">
                          <TableCell className="font-medium text-sm">{d?.item ?? ''}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">{d?.description ?? ''}</TableCell>
                          <TableCell>
                            <Badge variant="secondary" className="text-xs">{d?.phase ?? ''}</Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            )}

            {/* Assumptions */}
            {assumptions.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm mb-2 text-foreground">Assumptions</h4>
                <ul className="space-y-1.5">
                  {assumptions.map((a, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <FiCheckCircle className="h-3.5 w-3.5 text-accent mt-0.5 flex-shrink-0" />
                      <span>{a ?? ''}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Exclusions */}
            {exclusions.length > 0 && (
              <div>
                <h4 className="font-semibold text-sm mb-2 text-foreground">Exclusions</h4>
                <ul className="space-y-1.5">
                  {exclusions.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <FiAlertCircle className="h-3.5 w-3.5 text-destructive mt-0.5 flex-shrink-0" />
                      <span>{e ?? ''}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </ProposalSection>

        {/* Pricing */}
        <ProposalSection title="Pricing" icon={<FiDollarSign className="h-4 w-4" />}>
          <div className="space-y-4">
            {lineItems.length > 0 && (
              <div className="rounded-lg border border-border/30 overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-secondary/40">
                      <TableHead className="font-semibold text-xs">Item</TableHead>
                      <TableHead className="font-semibold text-xs">Description</TableHead>
                      <TableHead className="font-semibold text-xs text-center">Qty</TableHead>
                      <TableHead className="font-semibold text-xs text-right">Unit Price</TableHead>
                      <TableHead className="font-semibold text-xs text-right">Subtotal</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {lineItems.map((item, i) => (
                      <TableRow key={i} className="hover:bg-secondary/20">
                        <TableCell className="font-medium text-sm">{item?.item ?? ''}</TableCell>
                        <TableCell className="text-sm text-muted-foreground max-w-[200px]">{item?.description ?? ''}</TableCell>
                        <TableCell className="text-sm text-center">{item?.quantity ?? 0}</TableCell>
                        <TableCell className="text-sm text-right">{formatCurrency(item?.unit_price ?? 0, proposal?.currency)}</TableCell>
                        <TableCell className="text-sm text-right font-medium">{formatCurrency(item?.subtotal ?? 0, proposal?.currency)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {/* Pricing Summary */}
            <div className="flex justify-end">
              <div className="w-64 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">{formatCurrency(proposal?.subtotal ?? 0, proposal?.currency)}</span>
                </div>
                {(proposal?.discount_percentage ?? 0) > 0 && (
                  <div className="flex justify-between text-accent">
                    <span>Discount ({proposal?.discount_percentage ?? 0}%)</span>
                    <span>-{formatCurrency(proposal?.discount_amount ?? 0, proposal?.currency)}</span>
                  </div>
                )}
                <Separator className="bg-border/30" />
                <div className="flex justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="text-primary">{formatCurrency(proposal?.total ?? 0, proposal?.currency)}</span>
                </div>
              </div>
            </div>
          </div>
        </ProposalSection>

        {/* Timeline */}
        <ProposalSection title="Timeline" icon={<FiClock className="h-4 w-4" />}>
          <div className="space-y-4">
            {timelinePhases.map((phase, i) => {
              const milestones = Array.isArray(phase?.milestones) ? phase.milestones : []
              return (
                <div key={i} className="relative pl-8">
                  {/* Connector */}
                  {i < timelinePhases.length - 1 && (
                    <div className="absolute left-3 top-8 bottom-0 w-px bg-border/40" />
                  )}
                  {/* Dot */}
                  <div className="absolute left-1 top-1.5 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                    <span className="text-primary-foreground text-[10px] font-bold">{i + 1}</span>
                  </div>
                  {/* Content */}
                  <Card className="shadow-sm border-border/30">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-sm">{phase?.phase_name ?? ''}</h4>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                            {phase?.duration ?? ''}
                          </Badge>
                          <Badge variant="secondary" className="text-xs">
                            {phase?.start_offset ?? ''}
                          </Badge>
                        </div>
                      </div>
                      {milestones.length > 0 && (
                        <ul className="space-y-1">
                          {milestones.map((m, j) => (
                            <li key={j} className="flex items-center gap-2 text-xs text-muted-foreground">
                              <FiCheckCircle className="h-3 w-3 text-accent flex-shrink-0" />
                              <span>{m ?? ''}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )
            })}
          </div>
        </ProposalSection>

        {/* Terms & Conditions */}
        <ProposalSection title="Terms & Conditions" icon={<FiShield className="h-4 w-4" />}>
          <div className="space-y-4">
            {termsConditions.map((tc, i) => (
              <div key={i}>
                <h4 className="font-semibold text-sm mb-1">{tc?.section ?? ''}</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{tc?.content ?? ''}</p>
              </div>
            ))}
          </div>
        </ProposalSection>
      </div>
    </div>
  )
}

// ─── HISTORY CARD ────────────────────────────────────────────────────
function HistoryCard({
  item,
  onSelect,
  onDelete,
}: {
  item: HistoryItem
  onSelect: () => void
  onDelete: () => void
}) {
  return (
    <Card className="shadow-md border-border/30 hover:shadow-lg transition-shadow duration-200 cursor-pointer" onClick={onSelect}>
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-serif text-lg font-semibold truncate">{item?.proposal_title ?? 'Untitled'}</h3>
            <div className="flex items-center gap-3 mt-1.5 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <FiUsers className="h-3.5 w-3.5" />
                {item?.client_name ?? ''}
              </span>
              <span className="flex items-center gap-1">
                <FiCalendar className="h-3.5 w-3.5" />
                {formatDate(item?.created_at ?? '')}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs">{item?.formData?.dealType ?? ''}</Badge>
              <Badge variant="outline" className="text-xs border-primary/30 text-primary">{item?.formData?.industry ?? ''}</Badge>
              <span className="text-sm font-medium text-primary">{formatCurrency(item?.total ?? 0, item?.currency)}</span>
            </div>
          </div>
          <div className="flex items-center gap-1 ml-4">
            {item?.pdf_url && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground hover:text-primary"
                onClick={(e) => {
                  e.stopPropagation()
                  if (item.pdf_url) window.open(item.pdf_url, '_blank')
                }}
              >
                <FiDownload className="h-4 w-4" />
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
            >
              <FiTrash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

// ─── MAIN PAGE ───────────────────────────────────────────────────────
export default function Page() {
  // Navigation
  const [currentView, setCurrentView] = useState<'new' | 'history'>('new')

  // Sample data toggle
  const [showSampleData, setShowSampleData] = useState(false)

  // Form
  const [formData, setFormData] = useState<FormData>(EMPTY_FORM)

  // Agent state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [currentProposal, setCurrentProposal] = useState<ProposalData | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)

  // History
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<HistoryItem | null>(null)

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('proposal_history')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) {
          setHistory(parsed)
        }
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [])

  // Sample data toggle effect
  useEffect(() => {
    if (showSampleData) {
      setFormData(SAMPLE_FORM)
      if (!currentProposal) {
        setCurrentProposal(SAMPLE_PROPOSAL)
        setPdfUrl(null)
      }
    } else {
      setFormData(EMPTY_FORM)
      setCurrentProposal(null)
      setPdfUrl(null)
    }
  }, [showSampleData])

  // Form validation
  const isFormValid = useMemo(() => {
    return (
      formData.companyName.trim() !== '' &&
      formData.contactName.trim() !== '' &&
      formData.productService.trim() !== '' &&
      formData.painPoints.trim() !== '' &&
      formData.keyRequirements.trim() !== ''
    )
  }, [formData])

  // Update form field
  const updateField = useCallback((field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }, [])

  // Generate proposal
  const handleGenerate = useCallback(async () => {
    setLoading(true)
    setError(null)
    setActiveAgentId(AGENT_ID)

    const message = `Generate a comprehensive sales proposal with the following details:
Client Company: ${formData.companyName}
Contact Name: ${formData.contactName}
Industry: ${formData.industry || 'Not specified'}
Company Size: ${formData.companySize || 'Not specified'}
Deal Type: ${formData.dealType || 'New Business'}
Product/Service: ${formData.productService}
Budget Range: $${formData.budgetMin || '0'} - $${formData.budgetMax || '0'}
Deal Stage: ${formData.dealStage || 'Proposal'}
Pain Points: ${formData.painPoints}
Key Requirements: ${formData.keyRequirements}
Special Considerations: ${formData.specialConsiderations || 'None'}`

    try {
      const result = await callAIAgent(message, AGENT_ID)

      if (result.success && result?.response?.result) {
        const proposalData = result.response.result

        const proposal: ProposalData = {
          proposal_title: proposalData?.proposal_title || `Proposal for ${formData.companyName}`,
          client_name: proposalData?.client_name || formData.companyName,
          date: proposalData?.date || new Date().toLocaleDateString(),
          executive_summary: proposalData?.executive_summary || '',
          value_proposition: proposalData?.value_proposition || '',
          company_introduction: proposalData?.company_introduction || '',
          scope_summary: proposalData?.scope_summary || '',
          deliverables: Array.isArray(proposalData?.deliverables) ? proposalData.deliverables : [],
          assumptions: Array.isArray(proposalData?.assumptions) ? proposalData.assumptions : [],
          exclusions: Array.isArray(proposalData?.exclusions) ? proposalData.exclusions : [],
          line_items: Array.isArray(proposalData?.line_items) ? proposalData.line_items : [],
          subtotal: proposalData?.subtotal || 0,
          discount_percentage: proposalData?.discount_percentage || 0,
          discount_amount: proposalData?.discount_amount || 0,
          total: proposalData?.total || 0,
          currency: proposalData?.currency || 'USD',
          timeline_phases: Array.isArray(proposalData?.timeline_phases) ? proposalData.timeline_phases : [],
          terms_and_conditions: Array.isArray(proposalData?.terms_and_conditions) ? proposalData.terms_and_conditions : [],
        }

        const artifactPdfUrl = result?.module_outputs?.artifact_files?.[0]?.file_url || null

        setCurrentProposal(proposal)
        setPdfUrl(artifactPdfUrl)

        // Save to history
        const historyItem: HistoryItem = {
          id: generateUUID(),
          ...proposal,
          pdf_url: artifactPdfUrl,
          formData: { ...formData },
          created_at: new Date().toISOString(),
        }

        setHistory((prev) => {
          const updated = [historyItem, ...prev]
          try {
            localStorage.setItem('proposal_history', JSON.stringify(updated))
          } catch {
            // Ignore storage errors
          }
          return updated
        })
      } else {
        setError(result?.error || 'Failed to generate proposal. Please try again.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }, [formData])

  // Delete history item
  const deleteHistoryItem = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((item) => item.id !== id)
      try {
        localStorage.setItem('proposal_history', JSON.stringify(updated))
      } catch {
        // Ignore
      }
      return updated
    })
    if (selectedHistoryItem?.id === id) {
      setSelectedHistoryItem(null)
    }
  }, [selectedHistoryItem])

  // Filtered history
  const filteredHistory = useMemo(() => {
    const source = showSampleData && history.length === 0 ? SAMPLE_HISTORY : history
    if (!searchQuery.trim()) return source
    const q = searchQuery.toLowerCase()
    return source.filter(
      (item) =>
        (item?.client_name ?? '').toLowerCase().includes(q) ||
        (item?.proposal_title ?? '').toLowerCase().includes(q) ||
        (item?.formData?.dealType ?? '').toLowerCase().includes(q) ||
        (item?.formData?.industry ?? '').toLowerCase().includes(q)
    )
  }, [history, searchQuery, showSampleData])

  // Reset to new proposal from history detail view
  const handleBackToHistory = useCallback(() => {
    setSelectedHistoryItem(null)
  }, [])

  const handleNewProposal = useCallback(() => {
    setCurrentView('new')
    setCurrentProposal(null)
    setPdfUrl(null)
    setError(null)
    if (!showSampleData) {
      setFormData(EMPTY_FORM)
    }
  }, [showSampleData])

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-background text-foreground flex">
        {/* ─── SIDEBAR ──────────────────────────────────────── */}
        <aside className="w-64 bg-card border-r border-border/30 flex flex-col min-h-screen flex-shrink-0">
          {/* Logo / Title */}
          <div className="p-6 border-b border-border/20">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
                <FiFileText className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="font-serif text-lg font-semibold tracking-wide">ProposalForge</h1>
                <p className="text-xs text-muted-foreground">Sales Proposal Builder</p>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="p-3 flex-1">
            <button
              onClick={handleNewProposal}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200',
                currentView === 'new'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
              )}
            >
              <FiFilePlus className="h-4 w-4" />
              New Proposal
            </button>
            <button
              onClick={() => {
                setCurrentView('history')
                setSelectedHistoryItem(null)
              }}
              className={cn(
                'w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200 mt-1',
                currentView === 'history'
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-secondary/60 hover:text-foreground'
              )}
            >
              <FiClock className="h-4 w-4" />
              Proposal History
              {(showSampleData ? (history.length > 0 ? history.length : SAMPLE_HISTORY.length) : history.length) > 0 && (
                <Badge variant="secondary" className="ml-auto text-xs px-1.5 py-0">
                  {showSampleData ? (history.length > 0 ? history.length : SAMPLE_HISTORY.length) : history.length}
                </Badge>
              )}
            </button>
          </nav>

          {/* Sample Data Toggle */}
          <div className="p-4 border-t border-border/20">
            <div className="flex items-center justify-between">
              <Label htmlFor="sample-toggle" className="text-xs text-muted-foreground cursor-pointer">
                Sample Data
              </Label>
              <Switch
                id="sample-toggle"
                checked={showSampleData}
                onCheckedChange={setShowSampleData}
              />
            </div>
          </div>

          {/* Agent Info */}
          <div className="p-4 border-t border-border/20">
            <div className="flex items-center gap-2 mb-2">
              <FiActivity className="h-3.5 w-3.5 text-muted-foreground" />
              <span className="text-xs font-medium text-muted-foreground">Agents</span>
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <div className={cn('w-2 h-2 rounded-full', activeAgentId === AGENT_ID ? 'bg-accent animate-pulse' : 'bg-muted-foreground/30')} />
                <span className="text-xs text-muted-foreground">Proposal Orchestrator</span>
              </div>
              <p className="text-[10px] text-muted-foreground/60 leading-relaxed">
                Coordinates scope, pricing, timeline, and writing sub-agents.
              </p>
            </div>
          </div>
        </aside>

        {/* ─── MAIN CONTENT ─────────────────────────────────── */}
        <main className="flex-1 min-h-screen overflow-hidden">
          {currentView === 'new' ? (
            /* ─── NEW PROPOSAL VIEW ──────────────────────────── */
            <div className="flex h-screen">
              {/* Left Column - Input Form */}
              <div className="w-[42%] border-r border-border/20 flex flex-col min-w-0">
                <div className="px-6 py-4 border-b border-border/20">
                  <h2 className="font-serif text-xl font-semibold tracking-wide">Build Your Proposal</h2>
                  <p className="text-sm text-muted-foreground mt-0.5">Fill in the deal details to generate a comprehensive proposal.</p>
                </div>
                <ScrollArea className="flex-1">
                  <div className="p-6 space-y-5">
                    {/* Client Information Card */}
                    <Card className="shadow-md border-border/30">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                          <FiUsers className="h-4 w-4 text-primary" />
                          Client Information
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Company Name *</Label>
                          <Input
                            placeholder="e.g. Acme Corporation"
                            value={formData.companyName}
                            onChange={(e) => updateField('companyName', e.target.value)}
                            className="border-border/40 bg-background"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Contact Name *</Label>
                          <Input
                            placeholder="e.g. John Smith"
                            value={formData.contactName}
                            onChange={(e) => updateField('contactName', e.target.value)}
                            className="border-border/40 bg-background"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Industry</Label>
                            <Select value={formData.industry} onValueChange={(v) => updateField('industry', v)}>
                              <SelectTrigger className="border-border/40 bg-background">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {INDUSTRIES.map((ind) => (
                                  <SelectItem key={ind} value={ind}>{ind}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Company Size</Label>
                            <Select value={formData.companySize} onValueChange={(v) => updateField('companySize', v)}>
                              <SelectTrigger className="border-border/40 bg-background">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {COMPANY_SIZES.map((size) => (
                                  <SelectItem key={size} value={size}>{size}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Deal Context Card */}
                    <Card className="shadow-md border-border/30">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                          <FiBriefcase className="h-4 w-4 text-primary" />
                          Deal Context
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Deal Type</Label>
                            <Select value={formData.dealType} onValueChange={(v) => updateField('dealType', v)}>
                              <SelectTrigger className="border-border/40 bg-background">
                                <SelectValue placeholder="Select..." />
                              </SelectTrigger>
                              <SelectContent>
                                {DEAL_TYPES.map((dt) => (
                                  <SelectItem key={dt} value={dt}>{dt}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-2">
                            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Product / Service *</Label>
                            <Input
                              placeholder="e.g. Cloud Migration Services"
                              value={formData.productService}
                              onChange={(e) => updateField('productService', e.target.value)}
                              className="border-border/40 bg-background"
                            />
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Budget Min ($)</Label>
                            <div className="relative">
                              <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                              <Input
                                type="number"
                                placeholder="0"
                                value={formData.budgetMin}
                                onChange={(e) => updateField('budgetMin', e.target.value)}
                                className="pl-8 border-border/40 bg-background"
                              />
                            </div>
                          </div>
                          <div>
                            <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Budget Max ($)</Label>
                            <div className="relative">
                              <FiDollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                              <Input
                                type="number"
                                placeholder="0"
                                value={formData.budgetMax}
                                onChange={(e) => updateField('budgetMax', e.target.value)}
                                className="pl-8 border-border/40 bg-background"
                              />
                            </div>
                          </div>
                        </div>
                        <div>
                          <Label className="text-xs font-medium text-muted-foreground mb-2 block">Deal Stage</Label>
                          <div className="flex flex-wrap gap-2">
                            {DEAL_STAGES.map((stage) => (
                              <button
                                key={stage}
                                onClick={() => updateField('dealStage', stage)}
                                className={cn(
                                  'px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border',
                                  formData.dealStage === stage
                                    ? 'bg-primary text-primary-foreground border-primary'
                                    : 'bg-secondary/50 text-muted-foreground border-border/30 hover:bg-secondary hover:text-foreground'
                                )}
                              >
                                {stage}
                              </button>
                            ))}
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Requirements Card */}
                    <Card className="shadow-md border-border/30">
                      <CardHeader className="pb-3">
                        <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                          <FiTarget className="h-4 w-4 text-primary" />
                          Requirements
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Pain Points *</Label>
                          <Textarea
                            placeholder="Describe the client's current challenges and pain points..."
                            value={formData.painPoints}
                            onChange={(e) => updateField('painPoints', e.target.value)}
                            rows={3}
                            className="border-border/40 bg-background resize-none"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Key Requirements *</Label>
                          <Textarea
                            placeholder="What does the client need from this engagement?"
                            value={formData.keyRequirements}
                            onChange={(e) => updateField('keyRequirements', e.target.value)}
                            rows={3}
                            className="border-border/40 bg-background resize-none"
                          />
                        </div>
                        <div>
                          <Label className="text-xs font-medium text-muted-foreground mb-1.5 block">Special Considerations</Label>
                          <Textarea
                            placeholder="Any compliance requirements, preferences, or constraints..."
                            value={formData.specialConsiderations}
                            onChange={(e) => updateField('specialConsiderations', e.target.value)}
                            rows={2}
                            className="border-border/40 bg-background resize-none"
                          />
                        </div>
                      </CardContent>
                    </Card>

                    {/* Generate Button */}
                    <Button
                      onClick={handleGenerate}
                      disabled={!isFormValid || loading}
                      className="w-full h-12 text-sm font-semibold tracking-wide shadow-md transition-all duration-200"
                    >
                      {loading ? (
                        <span className="flex items-center gap-2">
                          <FiLoader className="h-4 w-4 animate-spin" />
                          Crafting your proposal...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          <FiFileText className="h-4 w-4" />
                          Generate Proposal
                        </span>
                      )}
                    </Button>

                    {/* Error */}
                    {error && (
                      <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 border border-destructive/20">
                        <FiAlertCircle className="h-4 w-4 text-destructive mt-0.5 flex-shrink-0" />
                        <p className="text-sm text-destructive">{error}</p>
                      </div>
                    )}

                    {/* Spacer for scroll */}
                    <div className="h-4" />
                  </div>
                </ScrollArea>
              </div>

              {/* Right Column - Preview */}
              <div className="flex-1 flex flex-col min-w-0">
                <div className="px-6 py-4 border-b border-border/20 flex items-center justify-between">
                  <div>
                    <h2 className="font-serif text-xl font-semibold tracking-wide">Proposal Preview</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">
                      {currentProposal ? 'Review your generated proposal below.' : 'Your proposal will appear here.'}
                    </p>
                  </div>
                  {currentProposal && pdfUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-2 border-primary/30 hover:bg-primary/10"
                      onClick={() => window.open(pdfUrl, '_blank')}
                    >
                      <FiDownload className="h-4 w-4" />
                      PDF
                    </Button>
                  )}
                </div>
                <ScrollArea className="flex-1">
                  {loading ? (
                    <ProposalSkeleton />
                  ) : currentProposal ? (
                    <ProposalPreview proposal={currentProposal} pdfUrl={pdfUrl} />
                  ) : (
                    /* Empty State */
                    <div className="flex items-center justify-center h-full min-h-[500px]">
                      <div className="text-center px-8 max-w-md">
                        <div className="w-20 h-20 rounded-2xl bg-secondary/60 flex items-center justify-center mx-auto mb-6">
                          <FiFile className="h-10 w-10 text-muted-foreground/50" />
                        </div>
                        <h3 className="font-serif text-lg font-semibold text-muted-foreground mb-2">
                          No Proposal Yet
                        </h3>
                        <p className="text-sm text-muted-foreground/70 leading-relaxed">
                          Fill in the deal details on the left and click{' '}
                          <span className="font-medium text-primary">Generate Proposal</span>{' '}
                          to create a comprehensive, professional sales proposal.
                        </p>
                      </div>
                    </div>
                  )}
                </ScrollArea>
              </div>
            </div>
          ) : (
            /* ─── HISTORY VIEW ──────────────────────────────── */
            <div className="flex flex-col h-screen">
              {selectedHistoryItem ? (
                /* History Detail View */
                <>
                  <div className="px-6 py-4 border-b border-border/20 flex items-center gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleBackToHistory}
                      className="flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                    >
                      <FiArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                    <Separator orientation="vertical" className="h-6 bg-border/30" />
                    <div className="flex-1 min-w-0">
                      <h2 className="font-serif text-xl font-semibold tracking-wide truncate">
                        {selectedHistoryItem?.proposal_title ?? 'Proposal Details'}
                      </h2>
                    </div>
                    {selectedHistoryItem?.pdf_url && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex items-center gap-2 border-primary/30 hover:bg-primary/10"
                        onClick={() => {
                          if (selectedHistoryItem?.pdf_url) window.open(selectedHistoryItem.pdf_url, '_blank')
                        }}
                      >
                        <FiDownload className="h-4 w-4" />
                        Download PDF
                      </Button>
                    )}
                  </div>
                  <ScrollArea className="flex-1">
                    <ProposalPreview
                      proposal={{
                        proposal_title: selectedHistoryItem?.proposal_title ?? '',
                        client_name: selectedHistoryItem?.client_name ?? '',
                        date: selectedHistoryItem?.date ?? '',
                        executive_summary: selectedHistoryItem?.executive_summary ?? '',
                        value_proposition: selectedHistoryItem?.value_proposition ?? '',
                        company_introduction: selectedHistoryItem?.company_introduction ?? '',
                        scope_summary: selectedHistoryItem?.scope_summary ?? '',
                        deliverables: Array.isArray(selectedHistoryItem?.deliverables) ? selectedHistoryItem.deliverables : [],
                        assumptions: Array.isArray(selectedHistoryItem?.assumptions) ? selectedHistoryItem.assumptions : [],
                        exclusions: Array.isArray(selectedHistoryItem?.exclusions) ? selectedHistoryItem.exclusions : [],
                        line_items: Array.isArray(selectedHistoryItem?.line_items) ? selectedHistoryItem.line_items : [],
                        subtotal: selectedHistoryItem?.subtotal ?? 0,
                        discount_percentage: selectedHistoryItem?.discount_percentage ?? 0,
                        discount_amount: selectedHistoryItem?.discount_amount ?? 0,
                        total: selectedHistoryItem?.total ?? 0,
                        currency: selectedHistoryItem?.currency ?? 'USD',
                        timeline_phases: Array.isArray(selectedHistoryItem?.timeline_phases) ? selectedHistoryItem.timeline_phases : [],
                        terms_and_conditions: Array.isArray(selectedHistoryItem?.terms_and_conditions) ? selectedHistoryItem.terms_and_conditions : [],
                      }}
                      pdfUrl={selectedHistoryItem?.pdf_url ?? null}
                    />
                  </ScrollArea>
                </>
              ) : (
                /* History List View */
                <>
                  <div className="px-6 py-4 border-b border-border/20">
                    <h2 className="font-serif text-xl font-semibold tracking-wide">Proposal History</h2>
                    <p className="text-sm text-muted-foreground mt-0.5">Browse and review your previously generated proposals.</p>
                  </div>
                  <div className="px-6 py-4">
                    <div className="relative">
                      <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by client name, deal type, or industry..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10 border-border/40 bg-background"
                      />
                    </div>
                  </div>
                  <ScrollArea className="flex-1 px-6">
                    {filteredHistory.length > 0 ? (
                      <div className="space-y-3 pb-6">
                        {filteredHistory.map((item) => (
                          <HistoryCard
                            key={item?.id ?? Math.random().toString()}
                            item={item}
                            onSelect={() => setSelectedHistoryItem(item)}
                            onDelete={() => {
                              if (item?.id) deleteHistoryItem(item.id)
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="flex items-center justify-center min-h-[400px]">
                        <div className="text-center px-8 max-w-md">
                          <div className="w-20 h-20 rounded-2xl bg-secondary/60 flex items-center justify-center mx-auto mb-6">
                            <FiClock className="h-10 w-10 text-muted-foreground/50" />
                          </div>
                          <h3 className="font-serif text-lg font-semibold text-muted-foreground mb-2">
                            {searchQuery ? 'No Matching Proposals' : 'No Proposals Yet'}
                          </h3>
                          <p className="text-sm text-muted-foreground/70 leading-relaxed mb-4">
                            {searchQuery
                              ? 'Try adjusting your search terms.'
                              : 'Create your first proposal to see it here!'}
                          </p>
                          {!searchQuery && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleNewProposal}
                              className="border-primary/30 hover:bg-primary/10"
                            >
                              <FiFilePlus className="h-4 w-4 mr-2" />
                              New Proposal
                            </Button>
                          )}
                        </div>
                      </div>
                    )}
                  </ScrollArea>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </ErrorBoundary>
  )
}
