import type { Certification } from '@/types/certification'

export const certifications = [
  {
    id: 'certification-001',

    name: 'Junior Mobile Programmer',

    issuer: 'Badan Nasional Sertifikasi Profesi (BNSP)',

    issueDate: '2026',

    // TODO: Add the expiration date if applicable.
    expiryDate: null,

    // TODO: Add the credential ID.
    credentialId: null,

    // TODO: Add the credential verification URL.
    credentialUrl: null,

    // TODO: Add the certificate image.
    image: null,
  },
  {
    id: 'certification-002',

    name: 'IT Specialist: HTML and CSS',

    issuer: 'Certiport',

    issueDate: '2025',

    // TODO: Add the expiration date if applicable.
    expiryDate: null,

    // TODO: Add the credential ID.
    credentialId: null,

    // TODO: Add the credential verification URL.
    credentialUrl: null,

    // TODO: Add the certificate image.
    image: null,
  },
] satisfies Certification[]
