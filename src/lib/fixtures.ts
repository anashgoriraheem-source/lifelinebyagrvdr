/**
 * Stubbed data for the product surface. Everything here is replaced by
 * real persistence (Netlify Database) and real device readings in later
 * milestones — see PLAN.md. Keep all fake data in this one module.
 */
import type { Contact, EmergencyNumbers, Threshold, VitalKey } from './types'

export type ContentStatus = 'approved' | 'pending' | 'rejected'

export type ContentRiskLevel = 'low' | 'moderate' | 'high' | 'critical'

export interface ContentMetadata {
  id: string
  topic: string
  educationalLevel: 'beginner' | 'intermediate' | 'advanced'
  contentType: 'lesson' | 'guide' | 'reference' | 'assessment' | 'scenario'
  author: string
  references: string[]
  creationDate: number
  lastUpdated: number
  reviewDate: number
  reviewStatus: ContentStatus
  riskClassification: ContentRiskLevel
  applicableAudience: 'children' | 'adults' | 'all'
  language: string
  version: string
  offlineAvailable: boolean
  revisionHistory: Array<{ version: number; date: number; changes: string; reviewer: string }>
}

export interface Reviewer {
  id: string
  name: string
  credentials: string[]
  specialty: string[]
  status: 'active' | 'inactive'
  lastReviewed: number
}

/** Patient profile with versioned metadata. */
export const PATIENT = {
  name: 'Ravi Sharma',
  age: 58,
  bloodType: 'B+',
  conditions: ['Type 2 diabetes', 'Hypertension'],
  allergies: ['Penicillin'],
  medications: ['Metformin', 'Amlodipine'],
  metadata: {
    id: 'patient-v1',
    topic: 'patient-profile',
    educationalLevel: 'intermediate',
    contentType: 'reference',
    author: 'Open Source Community',
    references: ['Indian Red Cross Guidelines'],
    creationDate: Date.now(),
    lastUpdated: Date.now(),
    reviewDate: 0,
    reviewStatus: 'pending',
    riskClassification: 'low',
    applicableAudience: 'all',
    language: 'en',
    version: '1.0.0',
    offlineAvailable: true,
    revisionHistory: [],
  },
}

/** Default contacts with version tracking. */
export const DEFAULT_CONTACTS: Contact[] = [
  { id: 'c1', name: 'Priya Sharma', relationship: 'Daughter', phone: '+91 98765 43210', call: true, sms: true },
  { id: 'c2', name: 'Arjun Sharma', relationship: 'Son', phone: '+91 91234 56780', call: true, sms: true },
  { id: 'c3', name: 'Dr. Meera Iyer', relationship: 'Doctor', phone: '+91 99887 76655', call: false, sms: true },
]

export const DEMO_DEVICE = { name: 'Demo band', battery: 82 }

export type ScenarioKey =
  | 'stable' | 'bp-spike' | 'bp-crash' | 'sugar-spike' | 'sugar-crash' | 'heart-racing' | 'low-oxygen' | 'fall'

export const SCENARIOS: { key: ScenarioKey; label: string }[] = [
  { key: 'stable', label: 'Stable' },
  { key: 'bp-spike', label: 'BP spike' },
  { key: 'bp-crash', label: 'BP crash' },
  { key: 'sugar-spike', label: 'Sugar spike' },
  { key: 'sugar-crash', label: 'Sugar crash' },
  { key: 'heart-racing', label: 'Heart racing' },
  { key: 'low-oxygen', label: 'Low oxygen' },
  { key: 'fall', label: 'Fall' },
]

/** Target values the demo simulator drifts toward for each scenario. */
export const SCENARIO_TARGETS: Record<Exclude<ScenarioKey, 'fall'>, { sys: number; dia: number; glucose: number; hr: number; spo2: number }> = {
  stable: { sys: 124, dia: 80, glucose: 112, hr: 74, spo2: 97 },
  'bp-spike': { sys: 196, dia: 124, glucose: 118, hr: 92, spo2: 96 },
  'bp-crash': { sys: 72, dia: 44, glucose: 110, hr: 112, spo2: 95 },
  'sugar-spike': { sys: 132, dia: 84, glucose: 348, hr: 88, spo2: 97 },
  'sugar-crash': { sys: 118, dia: 76, glucose: 46, hr: 104, spo2: 97 },
  'heart-racing': { sys: 142, dia: 90, glucose: 120, hr: 148, spo2: 96 },
  'low-oxygen': { sys: 128, dia: 82, glucose: 114, hr: 108, spo2: 84 },
}

/** Emergency numbers by country with validation metadata. */
export const EMERGENCY_BY_COUNTRY: Record<string, EmergencyNumbers & { metadata: ContentMetadata }> = {
  IN: { country: 'India', general: '112', police: '100', ambulance: '108', fire: '101', smsNumber: '112', metadata: { id: 'emergency-in-v1', topic: 'emergency-numbers', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: ['Indian Red Cross Guidelines'], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
  US: { country: 'United States', general: '911', police: '911', ambulance: '911', fire: '911', smsNumber: '911', metadata: { id: 'emergency-us-v1', topic: 'emergency-numbers', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: ['US Red Cross'], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
  GB: { country: 'United Kingdom', general: '999', police: '999', ambulance: '999', fire: '999', smsNumber: '999', metadata: { id: 'emergency-gb-v1', topic: 'emergency-numbers', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: ['UK NHS'], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
  EU: { country: 'European Union', general: '112', police: '112', ambulance: '112', fire: '112', smsNumber: '112', metadata: { id: 'emergency-eu-v1', topic: 'emergency-numbers', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: ['EU Resuscitation Council'], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
  AU: { country: 'Australia', general: '000', police: '000', ambulance: '000', fire: '000', smsNumber: '106', metadata: { id: 'emergency-au-v1', topic: 'emergency-numbers', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: ['Australian Red Cross'], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
}

/** Relationship options. */
export const RELATIONSHIPS = ['Spouse', 'Daughter', 'Son', 'Parent', 'Sibling', 'Friend', 'Neighbour', 'Doctor', 'Caregiver', 'Other']

/** Default thresholds with version tracking. */
export const DEFAULT_THRESHOLDS: Record<VitalKey, Threshold & { metadata: ContentMetadata }> = {
  bp: { below: 80, above: 180, above2: 120, metadata: { id: 'thresholds-bp-v1', topic: 'blood-pressure', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: [], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
  glucose: { below: 54, above: 320, metadata: { id: 'thresholds-glucose-v1', topic: 'blood-sugar', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: [], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
  hr: { below: 40, above: 130, metadata: { id: 'thresholds-hr-v1', topic: 'heart-rate', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: [], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
  spo2: { below: 88, above: null, metadata: { id: 'thresholds-spo2-v1', topic: 'oxygen', educationalLevel: 'beginner', contentType: 'reference', author: 'Open Source Community', references: [], creationDate: Date.now(), lastUpdated: Date.now(), reviewDate: 0, reviewStatus: 'approved' as const, riskClassification: 'low' as const, applicableAudience: 'all' as const, language: 'en', offlineAvailable: true, version: '1.0.0', revisionHistory: [] } },
}

/** Default medical reviewers. */
export const DEFAULT_REVIEWERS: Reviewer[] = [
  { id: 'r1', name: 'Dr. Ajay Kumar', credentials: ['MBBS', 'MD General Medicine'], specialty: ['Cardiology', 'Emergency Medicine'], status: 'active', lastReviewed: 0 },
  { id: 'r2', name: 'Dr. Sunita Rao', credentials: ['MBBS', 'PGDN'], specialty: ['Diabetology', 'Endocrinology'], status: 'active', lastReviewed: 0 },
  { id: 'r3', name: 'Indian Red Cross', credentials: ['National Society'], specialty: ['First Aid', 'Disaster Relief'], status: 'active', lastReviewed: 0 },
]