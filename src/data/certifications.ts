import type { Certification } from '@/types/certification'

import bnspCertificate from '@/assets/images/certifications/bnsp-junior-mobile-programmer.webp'
import certiportCertificate from '@/assets/images/certifications/certiport-html-css.webp'
import toeicCertificate from '@/assets/images/certifications/toeic-incomplete-sentences.webp'
import ciscoNetworkCertificate from '@/assets/images/certifications/cisco-network-addressing.webp'
import ciscoCcnaCertificate from '@/assets/images/certifications/cisco-ccna-srwe.webp'

export const certifications = [
  {
    id: 'certification-001',
    name: 'Junior Mobile Programmer',
    issuer: 'BNSP - LSP Informatika',
    issueDate: '2026-03-17',
    expiryDate: '2029-03-17',
    credentialId: '62019 2514 4 0038880 2026',
    credentialUrl: null,
    image: bnspCertificate,
  },
  {
    id: 'certification-002',
    name: 'IT Specialist: HTML and CSS',
    issuer: 'Certiport',
    issueDate: '2025-08-11',
    expiryDate: '2030-08-11',
    credentialId: '2KpR-XM3V',
    credentialUrl: 'https://verify.certiport.com/',
    image: certiportCertificate,
  },
  {
    id: 'certification-003',
    name: 'TOEIC Test 3 - Incomplete Sentences',
    issuer: 'ProProfs',
    issueDate: '2024-05-03',
    expiryDate: '2026-05-03',
    credentialId: null,
    credentialUrl: null,
    image: toeicCertificate,
  },
  {
    id: 'certification-004',
    name: 'Network Addressing and Basic Troubleshooting',
    issuer: 'Cisco Networking Academy',
    issueDate: '2023-12-10',
    expiryDate: null,
    credentialId: '168c854c-cd74-456f-b037-25de36a98e13',
    credentialUrl: null,
    image: ciscoNetworkCertificate,
  },
  {
    id: 'certification-005',
    name: 'CCNAv7: Switching, Routing, and Wireless Essentials',
    issuer: 'Cisco Networking Academy',
    issueDate: '2023-02-20',
    expiryDate: null,
    credentialId: 'fa457ca8-e538-4d2b-8a5f-acb45eb98b05',
    credentialUrl: null,
    image: ciscoCcnaCertificate,
  },
] satisfies Certification[]
