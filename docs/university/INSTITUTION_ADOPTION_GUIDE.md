# Institution adoption guide

## Governance

Assign named owners for academic content, privacy, security, accessibility, IT deployment, student support, and product decisions. Maintain a decision log for every curriculum status change, integration, hosted-data flow, and public claim.

## Academic configuration

1. Identify institution, affiliating university, programme, branch, regulation/admission batch, and semester structure.
2. Link to official source documents rather than copying protected material.
3. Configure subject codes, credits, attendance thresholds, grading rules, assessments, laboratories, and project expectations.
4. Validate prerequisites and remove cycles.
5. Obtain academic-owner approval and record checksum/review date.
6. Display generic/community/student-created status clearly wherever official verification is absent.

## Branding and publication

An institution edition should define the product name, icon, publisher, copyright, support email, privacy URL, terms URL, website, signing identity, versioning scheme, and relationship to the upstream KadamOne project. Retain the MIT notice.

## Privacy and data protection

The local-first edition minimises central data. If the institution adds identity, sync, analytics, hosted AI, or support uploads, document each data flow and assign roles. Establish purpose, notice, lawful processing basis, security safeguards, retention, student rights, grievance handling, processor contracts, breach response, and deletion.

The Digital Personal Data Protection Act commenced in phases from 13 November 2025, and MeitY published the Digital Personal Data Protection Rules, 2025. Institution counsel should assess the implementation timeline and the precise obligations applicable at launch.

Primary sources:

- [India Code - Digital Personal Data Protection Act, 2023](https://www.indiacode.nic.in/bitstream/123456789/22037/1/a2023-22.pdf)
- [MeitY - Digital Personal Data Protection Rules, 2025](https://www.meity.gov.in/documents/act-and-policies/digital-personal-data-protection-rules-2025-gDOxUjMtQWa)

## Security

Before public publication:

- commission threat modelling and an external penetration test;
- remediate applicable dependency advisories;
- use Windows and Android production signing identities;
- store tokens in OS secure storage;
- terminate hosted traffic over HTTPS and use audited authentication;
- protect administration with least privilege and audit logs;
- verify backup, restore, migration, export, deletion, incident, and rollback procedures;
- publish checksums and a vulnerability-reporting channel.

## Accessibility and inclusion

Test keyboard-only operation, visible focus, screen readers, contrast, zoom, reduced motion, text-only companion mode, Hindi readiness, low-data conditions, and entry-level computer literacy. Include students with disabilities in the pilot.

## Support and lifecycle

Define supported operating systems, response targets, severity levels, maintenance windows, update policy, end-of-support notice, data compatibility, rollback, documentation ownership, and escalation contacts. The institution must not publish an edition with placeholder contacts or unowned incident responsibilities.
