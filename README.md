# HashGuard (Sevana)

### A Privacy-First Digital Safety Companion

**Team:** Nexio\
**Project context:** Artemia 2.0\
**Primary platform:** Android-first mobile application (React Native + Expo)\
**Secondary platform:** Companion web dashboard for authorised partners

------------------------------------------------------------------------

## Table of Contents

-   [Overview](#overview)
-   [The Problem](#the-problem)
-   [Our Solution](#our-solution)
-   [Vision and Objectives](#vision-and-objectives)
-   [Target Users](#target-users)
-   [Design Principles](#design-principles)
-   [Mobile Application Features](#mobile-application-features)
-   [Key User Journey](#key-user-journey)
-   [Companion Web Dashboard](#companion-web-dashboard)
-   [Privacy, Safety and Security](#privacy-safety-and-security)
-   [High-Level Technical Concept](#high-level-technical-concept)
-   [Prototype Scope and Limitations](#prototype-scope-and-limitations)
-   [Accessibility and Inclusivity](#accessibility-and-inclusivity)
-   [Design System](#design-system)
-   [Mobile Tech Stack](#mobile-tech-stack)
-   [Repository Structure](#repository-structure)
-   [Getting Started](#getting-started)
-   [Demonstration Guide](#demonstration-guide)
-   [Future Roadmap](#future-roadmap)
-   [Responsible Deployment](#responsible-deployment)
-   [Team](#team)

------------------------------------------------------------------------

## Overview

**HashGuard (Sevana)** is a proposed privacy-first digital safety
companion designed to support people affected by image-based abuse,
including the non-consensual creation or distribution of manipulated
images and related online blackmail.

The project focuses on the difficult period after harmful content has
been created or shared: how can a person preserve useful information,
seek help, report the incident, and reduce further distribution without
being asked to expose or circulate sensitive content again?

HashGuard brings together evidence organisation, guided reporting,
privacy education, threat-awareness support, and trusted-contact
resources in one mobile-first experience. A companion web dashboard is
proposed for authorised partner organisations to review aggregated,
anonymised trends and report-status information.

**Core design promise:** The original sensitive image should remain on
the user's device. The proposed system uses an on-device digital
fingerprinting approach, sharing only the fingerprint and carefully
minimised, anonymised metadata where an approved integration requires
it.

HashGuard is designed around the user's safety, dignity, privacy, and
ability to make informed decisions. It is not intended to replace
professional, legal, platform, or child-protection support.

## The Problem

Image-based abuse can involve real images shared without consent or
manipulated images created using editing and AI tools. Such content may
be used to intimidate, humiliate, threaten, or blackmail a person.
School-age girls and young women can be particularly vulnerable, while
families, schools, and support networks may not know how to respond.

The project proposal identifies several connected challenges:

-   **Fear and stigma:** People may hesitate to seek help because they
    fear blame, judgement, or further exposure.
-   **Unclear reporting pathways:** A person may not know which
    platform, organisation, or authority to contact, or what information
    to provide.
-   **Evidence can disappear:** Messages, accounts, and group chats may
    be deleted, making it harder to reconstruct what happened later.
-   **Unsafe evidence handling:** Asking someone to forward or upload
    sensitive content can create another privacy risk.
-   **Slow or inconsistent takedowns:** Content may be hosted on
    platforms operated outside the user's local jurisdiction.
-   **Limited support and awareness:** Parents, guardians, schools, and
    communities may lack accessible guidance on what steps to take.

The proposal highlights the need to support a person after harmful
content exists: preserving useful information and reporting safely
without re-sharing the content. Its illustrative scenario is a fictional
composite involving a school-age student who discovers that a
manipulated image is circulating in a class-related online group and
does not know whom to contact.

### The gap we address

Many familiar safety tools concentrate on physical emergencies.
HashGuard focuses on **privacy-preserving support after image-based
digital harm has occurred**, especially the ability to organise evidence
and move towards appropriate reporting without re-sharing the harmful
image.

## Our Solution

HashGuard is an Android-first, lightweight, offline-oriented mobile
application concept supported by a companion web dashboard for
authorised organisations.

The solution is organised around three primary goals:

1.  **Preserve evidence safely** --- help users record relevant incident
    details and maintain an organised, timestamped evidence log.
2.  **Support action to limit further spread** --- explain available
    reporting and takedown pathways and prepare structured information
    for those processes.
3.  **Help users report and find support** --- guide users through next
    steps and make it easier to reach a trusted adult or appropriate
    support organisation.

The mobile application is the main user-facing product. It is designed
to be calm, discreet, simple to navigate, and supportive rather than
alarming or judgemental.

The partner dashboard is a secondary component. It is intended to help
authorised organisations understand broad patterns and coordinate
prevention or response activities using aggregated information rather
than private user content.

## Vision and Objectives

### Vision

To make digital safety support more accessible, understandable, and
privacy-preserving, so that people facing online privacy threats can
take informed steps without unnecessary exposure or blame.

### Objectives

-   Provide a simple place to organise incident-related information.
-   Demonstrate an on-device fingerprinting model that avoids uploading
    the original sensitive image.
-   Help users understand possible warning signs in threatening text.
-   Make reporting pathways easier to understand.
-   Provide a structured way to prepare complaint and takedown
    information.
-   Encourage safe access to trusted adults and support resources.
-   Improve digital safety awareness through short learning content.
-   Consider users with limited connectivity, different language needs,
    and lower-end devices.
-   Give authorised partners access to carefully anonymised,
    aggregate-level insights in a future deployment.

## Target Users

### Primary users

-   Girls and women affected by image-based abuse or online privacy
    violations.
-   School-age users who need age-appropriate guidance and a safe route
    to trusted support.
-   People who are unsure how to document an incident or where to report
    it.

### Secondary users and stakeholders

-   Parents and guardians who need clear guidance on how to support
    someone.
-   Trusted adults selected by the user.
-   Schools and educational institutions.
-   Relevant digital safety, child-protection, and support
    organisations.
-   Authorised partner organisations such as CERT-related teams and
    NGOs.

The application should not assume that every user has a supportive
family environment. It should allow users to identify a trusted person
they choose and should avoid pressuring them to disclose information to
an unsafe contact.

## Design Principles

The experience is designed for someone who may be worried, distressed,
or concerned that another person can see their phone.

### 1. Calm and blame-free

-   Use reassuring, plain-language messages.
-   Avoid blaming or questioning the person affected.
-   Communicate that the incident is not the user's fault.
-   Keep warning colours and alarming language to a minimum.

### 2. Discreet

-   Use a neutral product identity such as **Sevana** where appropriate.
-   Consider optional app locking.
-   Provide a clearly visible Quick Exit interaction in the intended
    product design.
-   Avoid displaying sensitive incident details unnecessarily.

### 3. Few steps

-   Keep important actions easy to find.
-   Use clear labels and familiar icons.
-   Break complex processes into short, understandable steps.
-   Avoid asking multiple unrelated questions on one screen.

### 4. Trilingual and low-literacy friendly

The proposed experience is intended to support **Sinhala, Tamil, and
English**. The design should favour simple sentences, recognisable
icons, readable typography, and optional read-aloud support where
implemented.

### 5. Low-end-device and connectivity aware

The concept prioritises lightweight screens and offline-friendly access
to essential guidance. Network-dependent functions should clearly
communicate when connectivity is required. SMS fallback was identified
as a possible approach for alerts, subject to a safe and consent-based
implementation.

## Mobile Application Features

The mobile application is the primary product experience. The following
describes the intended feature set; some interactions may be simulated
in the demonstration prototype.

### 1. Home Dashboard

The Home screen is a compact starting point rather than a data-heavy
analytics page. It provides: - A welcoming, reassuring introduction. -
Quick access to the most important actions. - A small recent-activity
area where appropriate. - Clear access to the main application
sections. - A consistent bottom navigation bar.

The goal is to help users find the next useful action without
overwhelming them.

### 2. Evidence Vault

The Evidence Vault is intended to help users organise information
associated with an incident.

Conceptual capabilities include: - Creating an evidence record. -
Recording relevant incident details. - Viewing saved records. -
Reviewing a timestamped evidence timeline. - Viewing the status of a
fingerprinting step in the proposed workflow. - Keeping sensitive source
material on the device rather than sending it to a server.

The prototype may use fictional records and a simulated fingerprinting
animation. It must not ask users to provide real abusive or intimate
content for a demonstration.

### 3. On-Device Digital Fingerprinting

Digital fingerprinting, or hashing, is a core technical concept in the
proposal.

At a high level: 1. A supported implementation processes selected
content locally on the user's device. 2. It generates a digital
fingerprint using an approved hashing approach. 3. The original content
is not uploaded as part of this proposed workflow. 4. Where an
authorised platform integration exists, the fingerprint may be used to
check for matching known content or support an approved
blocking/reporting process.

**Important limitation:** A fingerprint is not itself a takedown
mechanism. Matching and blocking depend on participating platforms,
compatible systems, and appropriate governance. Fingerprint matching
generally applies to known content and cannot guarantee detection of
every edited, transformed, or newly created copy.

### 4. Evidence Timeline

The timeline helps users organise the sequence of relevant events.
Possible record fields include: - Date and time recorded. - Type of
event or evidence entry. - A short user-provided description. - A local
record identifier. - Processing or review status, where applicable.

The proposed system aims for timestamped, tamper-evident records. A real
tamper-evident implementation would require a defined data model, secure
storage, integrity verification, and security review. A visual timeline
in the prototype does not by itself provide tamper resistance.

### 5. AI Threat Assistant

The AI Threat Assistant is intended to help users understand potentially
threatening text.

Proposed interaction: 1. The user chooses to paste a text message into
the assistant. 2. The system analyses the text for possible warning
signs, such as coercive or blackmail-like language. 3. It presents a
cautious explanation and practical next-step guidance. 4. It encourages
the user to seek help from a trusted adult or appropriate support
service where relevant.

**Privacy boundary:** The concept is based on text input, not uploading
private images. Users should be told what happens to submitted text
before using a real service. A production system would need transparent
data handling, safeguards, and testing for false positives and false
negatives.

The assistant is not a legal decision-maker, emergency service, or
substitute for a trained professional. An automated classification must
not be presented as proof that a crime has or has not occurred.

### 6. Privacy Check-up

The Privacy Check-up is a preventive feature intended to help users
review everyday digital privacy practices.

Potential topics include: - Social media account privacy. - Audience and
visibility settings. - Profile information shared publicly. -
Permissions and account-security habits. - Awareness of where personal
photos and information are shared.

It should provide practical explanations and user-controlled
recommendations rather than blame or fear-based messaging.

### 7. Safety Action Plan

The Action Plan turns general advice into a sequence of understandable
steps. It is intended to: - Explain what a user can consider doing
next. - Encourage the user not to engage with coercive demands. -
Explain how to seek help from a trusted adult or appropriate
organisation. - Guide the user towards relevant reporting resources. -
Help users keep track of steps they have completed.

Guidance should be reviewed by qualified local child-protection and
legal experts before real-world deployment.

### 8. Reporting Hub

The Reporting Hub is designed to reduce confusion about reporting. It
can provide: - Explanations of available reporting routes. - Guidance on
what information may be useful. - Links or directions to appropriate
platform or authority reporting channels, once verified. - A structured
path from evidence records to a report draft.

The app should not promise that a report has been received unless an
actual, verified submission integration confirms it.

### 9. Complaint and Takedown Pack Generator

The proposed generator helps organise relevant information into a
structured document or message that a user can review before sending.

Intended capabilities: - Collect only necessary incident details. -
Produce a clear summary. - Organise relevant dates and evidence-record
references. - Support Sinhala, Tamil, and English output. - Prepare
platform-specific or authority-specific formats where verified guidance
is available. - Allow the user to review and decide whether to share the
result.

The generator should never attach or transmit the original sensitive
image by default. The user should remain in control of any sharing
action.

### 10. Case Tracker

The Case Tracker is intended to help users organise the status of
reports or support requests.

A prototype may show sample statuses such as: - Draft - Ready for
review - Submitted externally - Awaiting response - Resolved - Closed

These labels must not imply a real submission or official case status
when the prototype uses mock data. In a production system, status
updates would need verified integrations or clear manual-entry labels.

### 11. Trusted Circle

The Trusted Circle helps users identify people they feel comfortable
approaching.

Possible capabilities: - Add or edit a trusted contact. - Record the
contact's relationship or role. - Prepare a supportive message. - Review
the message before sharing it. - Choose whether to contact the person.

The feature should not automatically notify anyone or disclose an
incident without the user's informed action, except where a separately
reviewed safeguarding process legally and ethically requires otherwise.

### 12. Support Resources

This area brings together helpful information and guidance. It may
include: - Digital safety guidance. - How to seek help. - Guidance for
parents and guardians. - Information for schools and support
organisations. - Verified local support contacts and reporting routes,
once reviewed and maintained.

Resource information must be checked regularly before deployment. The
prototype should use clearly labelled sample content if live resources
have not been verified.

### 13. Learning Hub

The Learning Hub is the prevention and awareness component. It may
include: - Short digital safety lessons. - Recognising manipulation and
coercive online behaviour. - Understanding privacy settings. - Knowing
how and when to seek support. - Interactive knowledge checks and
quizzes. - School awareness modules as a future extension.

### 14. Quick Exit and Discreet Use

The concept includes a Quick Exit feature for situations where a user
may be concerned about someone viewing their screen. The intended design
is to provide a fast way to leave the app and move to a neutral screen
or destination.

A visual prototype can demonstrate the interaction, but a real
implementation must be tested across operating systems. It must not be
described as guaranteed to erase activity, hide all traces, or protect a
device from monitoring software.

### 15. Settings and Accessibility

The Settings area is intended to include: - Language selection. -
Privacy preferences. - Notification preferences. - Accessibility
options. - App-lock preferences, if implemented. - Help and about
information.

Settings should explain the effect of each option in plain language.

## Key User Journey

The main journey is designed around a person who needs support after
discovering that private or manipulated content may be circulating
online.

1.  **Open the app:** The user sees a calm, discreet interface and can
    access the main actions.
2.  **Understand the concern:** The user may use the text-only Threat
    Assistant to review a concerning message.
3.  **Organise information:** The user creates an evidence record and
    reviews the Evidence Vault.
4.  **Understand the next steps:** The Safety Action Plan provides
    structured guidance.
5.  **Prepare a report:** The Reporting Hub and Complaint Generator help
    organise information for review.
6.  **Track the process:** The user can organise report status in the
    Case Tracker.
7.  **Reach support:** The user can choose someone from the Trusted
    Circle or review support resources.
8.  **Build future awareness:** The user can use the Learning Hub and
    Privacy Check-up.

At every stage, the user should remain in control of what information is
recorded and shared.

## Mobile Application Structure

### Main navigation

  -----------------------------------------------------------------------
  Section                             Purpose
  ----------------------------------- -----------------------------------
  Home                                Compact overview and quick actions

  Evidence                            Evidence Vault, records, details,
                                      and timeline

  Action Plan                         Safety guidance, Reporting Hub,
                                      complaint preparation, and Case
                                      Tracker

  Support                             Trusted Circle, support resources,
                                      and Learning Hub

  Settings                            Language, privacy, accessibility,
                                      and application preferences
  -----------------------------------------------------------------------

### Supporting screens and flows

Depending on the implemented prototype, supporting screens may
include: - Splash and onboarding. - Language selection. - Optional PIN
or app-lock concept. - AI Threat Assistant. - Privacy Check-up. -
Evidence creation and detail views. - Fingerprinting demonstration. -
Complaint preview. - Case detail view. - Add trusted contact. - Learning
content and quiz screens. - Notifications and preferences. - Quick Exit
demonstration.

Navigation should remain consistent, and interactive controls should
provide clear feedback. Forms should validate required fields and
explain errors in plain language. Empty, loading, and unavailable states
should be considered rather than leaving blank screens.

## Companion Web Dashboard

The web dashboard is a secondary interface intended for authorised
partner organisations. It is not the main user-facing application.

Potential partner users include relevant digital safety organisations,
schools, NGOs, and authorised administrators.

### Intended dashboard areas

-   **Overview:** High-level aggregate statistics and recent activity.
-   **Trend insights:** Aggregated trends by category, time, or platform
    where data is available.
-   **Regional insights:** Broad geographic patterns, with safeguards
    against identifying individuals or small groups.
-   **Reports and case status:** Operational views of report progress
    where verified status data exists.
-   **Awareness programmes:** Information about prevention and education
    activities.
-   **Organisation and role management:** Access control for authorised
    partner users.
-   **Notifications:** Relevant operational updates.
-   **Analytics exports:** Carefully controlled aggregate reports.
-   **Audit logs:** Records of authorised dashboard activity.

### Partner data boundaries

The dashboard should not display original sensitive images, private
message contents, unnecessary personal identifiers, or individual-level
details that could expose a user. Use aggregation thresholds and
suppression rules to reduce re-identification risk. Access should be
role-based and audited in a real deployment.

## Privacy, Safety and Security

Privacy is a foundational requirement, not an optional feature.

### Data minimisation

Collect only information necessary for a clearly explained purpose.
Avoid collecting identity details or sensitive content merely because
they may be technically convenient.

### Keep original sensitive content on-device

The proposed fingerprinting workflow is designed so the original image
remains on the user's device. A real implementation must verify that
files are not silently copied to application storage, logs, analytics,
crash reports, backups, or external services.

### Fingerprints are still sensitive data

A hash should not automatically be treated as anonymous or harmless.
Depending on the system and context, fingerprints can be linkable or
reveal information. They require access controls, retention rules, and
security review.

### Consent and user control

-   Explain what data is processed and why.
-   Make sharing actions explicit.
-   Let users review generated reports before sending.
-   Avoid automatic disclosure to contacts or organisations.
-   Make optional features clearly optional.

### Secure storage and access

A production implementation should assess: - Secure local storage. -
Encryption at rest and in transit where applicable. - Authentication and
session management, if accounts are introduced. - Role-based access for
partner users. - Audit logging. - Retention and deletion policies. -
Secure update and vulnerability-management processes.

### Child safety and safeguarding

Because the concept may be used by minors, real deployment requires
specialist child-protection review, age-appropriate content, carefully
designed escalation guidance, and clear processes for responding to
safeguarding concerns.

### Safe prototype data

All demonstrations, screenshots, test records, and sample messages
should be fictional and non-graphic. Do not use real intimate images or
ask participants to upload them.

## High-Level Technical Concept

The proposal describes three connected parts.

### Mobile application

Responsible for user-facing guidance, local evidence organisation, the
proposed on-device fingerprinting process, action-pack preparation, and
privacy and support features.

### Backend services

In a future deployment, backend services may support approved workflows
and receive only the minimum required information, such as fingerprints
and anonymised metadata. The exact data model, hosting design, retention
policy, and security controls require technical and legal review.

### Partner web dashboard

Responsible for presenting aggregated and anonymised insights, showing
operational report status where connected to verified workflows, and
supporting authorised partner coordination and prevention activities.

### Conceptual data flow

``` text
                 USER
                  |
                  v
        HASHGUARD MOBILE APP
          /       |        \
         /        |         \
        v         v          v
 Evidence      Guidance    Support
 Vault         & Reports   Resources
        |
        v
 On-device processing
        |
        v
 Digital fingerprint
        |
        |  Only approved, minimised data
        v
 Future backend / approved integrations
        |
        v
 Aggregated, anonymised information
        |
        v
 Authorised Partner Dashboard
```

This diagram represents the intended architecture, not a claim that all
services and integrations are currently operational.

## Prototype Scope and Limitations

The current project is a design/prototype demonstration. The proposal
explicitly places several production capabilities outside the
design-project scope.

### Included in the concept and prototype experience

-   Mobile-first user experience.
-   Main navigation and feature flows.
-   Evidence Vault interface.
-   Evidence timeline interface.
-   Fingerprinting workflow demonstration.
-   Text-only Threat Assistant interface and simulated analysis.
-   Privacy Check-up interface.
-   Safety Action Plan.
-   Reporting Hub and complaint-pack preview.
-   Case Tracker interface.
-   Trusted Circle and support resources.
-   Learning Hub and quiz interactions.
-   Quick Exit and settings concepts.
-   Companion partner dashboard concept.

### Not established as production functionality

Unless separately implemented and security-tested, the prototype does
**not** establish that it has: - A production cryptographic hashing
engine. - Live matching against social platforms. - Automatic prevention
of further sharing. - Direct platform takedown integrations. - Live
submission to police, CERT, or other authorities. - Official case-status
integrations. - A production AI threat-classification service. - A live
backend or partner data pipeline. - A legally validated
evidence-preservation mechanism. - Production-grade authentication,
encryption, or secure storage.

For a frontend demonstration, sample records and local UI state may be
used to make screens interactive. Simulated results must be labelled as
demonstrations and must not be presented as verified external actions.

### Important limits of fingerprint matching

Fingerprint matching is useful only within systems that support the
relevant matching process. It is generally most useful for identifying
known copies and may not detect every altered or transformed version.
Where a platform does not participate, users may need to rely on its
reporting process or an appropriate legal/support route.

## Accessibility and Inclusivity

The design aims to support different levels of digital confidence and
connectivity: - Sinhala, Tamil, and English language support as a
product goal. - Clear labels and readable text. - Consistent navigation
and familiar icons. - Adequate contrast and touch-target sizes. - Short
instructions and simple language. - Optional read-aloud support as a
proposed enhancement. - Lightweight screens and offline-friendly
guidance. - Respectful, non-judgemental language. - User choice over
trusted contacts and information sharing.

Accessibility should be tested with real users and specialists rather
than assumed from visual design alone.

## Design System

The mobile UI evolved from the initial proposal's deep-teal and
soft-gold direction to a softer pastel pink, lavender, white, and purple
visual system for the current prototype interface.

### Current mobile visual direction

  Element          Design specification
  ---------------- ----------------------
  Background       `#FFF8FB`
  Primary pink     `#F8C8E2`
  Secondary pink   `#FCE4F1`
  Lavender         `#E9DDFB`
  Primary purple   `#6547B8`
  Deep purple      `#49348C`
  White            `#FFFFFF`
  Primary text     `#393047`
  Secondary text   `#82778E`
  Success          Soft pastel green
  Warning          Soft pastel peach

### Typography and components

-   Main headings: approximately 22--28 px, semibold.
-   Section headings: approximately 17--20 px, semibold.
-   Body text: approximately 14--16 px.
-   Supporting labels: approximately 12--13 px.
-   Main cards: approximately 20--24 px corner radius.
-   Input fields: approximately 14--18 px corner radius.
-   Buttons: rounded or pill-shaped.
-   Shadows: subtle, with thin borders preferred over heavy shadows.

### Visual principles

-   Use calm, friendly illustrations rather than graphic or distressing
    imagery.
-   Keep the interface consistent across all screens.
-   Use warning colours sparingly.
-   Maintain readable contrast and clear hierarchy.
-   Keep mobile layouts suitable for common smartphone screen sizes.
-   Make complex technical concepts understandable through simple visual
    explanations.

## Mobile Tech Stack

The mobile application is built with **React Native and Expo, in
TypeScript**. Expo suits an Android-first, offline-oriented prototype: it
runs in Expo Go for quick demonstrations and builds Android APKs through
EAS Build.

| Area | Choice | Purpose |
|---|---|---|
| Framework | Expo + React Native + TypeScript | One codebase, Android-first |
| Navigation | Expo Router (file-based) | The five tabs map directly to folders |
| State | Zustand | Lightweight global state |
| Local data | `expo-sqlite` | Evidence records, timeline and cases stored on the device |
| PIN and secrets | `expo-secure-store` | PIN stored in Android's secure storage |
| Biometric unlock | `expo-local-authentication` | Optional fingerprint unlock |
| Hashing (demonstration) | `expo-crypto` (SHA-256) | On-device fingerprint for the demo |
| Animation | `react-native-reanimated`, `lottie-react-native` | Fingerprinting animation and transitions |
| Languages | `i18next`, `react-i18next`, `expo-localization` | Sinhala, Tamil and English |
| Fonts | `expo-font` with Noto Sans, Noto Sans Sinhala, Noto Sans Tamil | Reliable Sinhala and Tamil rendering |
| Read-aloud | `expo-speech` | Optional voice support |
| Icons | `phosphor-react-native`, `react-native-svg` | Free, open-source icon set |
| Forms | `react-hook-form`, `zod` | Validation with plain-language errors |
| Discreet use | `expo-screen-capture` | Hides content in screenshots and the recent-apps view |
| Sharing | `expo-clipboard`, `expo-sms`, React Native `Share` | User-initiated copying and sharing only |
| Testing | Jest, React Native Testing Library | Screen and flow tests |

### Implementation notes

-   **Hashing:** SHA-256 demonstrates the on-device fingerprint concept.
    Production systems such as StopNCII use perceptual hashes (for
    example PDQ), which tolerate small edits. Evaluating a perceptual
    hashing approach is Phase 2 work, and the demonstration must be
    labelled as such.
-   **No image copying:** Standard image pickers copy the selected photo
    into the app's cache, which would break the "never copied" promise.
    The prototype uses a bundled, non-graphic sample illustration
    instead of the user's gallery.
-   **Threat Assistant:** The prototype uses a simple on-device phrase
    checker in `services/threatAnalyzer.ts`. It works offline and
    nothing leaves the device.
-   **Discreet identity:** The app name is set to "Sevana" in
    `app.json`. Switchable launcher icons need native code and are a
    later enhancement.

## Repository Structure

``` text
hashguard/
├── README.md
├── docs/
│   └── Nexio_Artemia_Proposal.pdf
│
├── mobile-app/
│   ├── app/                          # Screens (Expo Router: folders = routes)
│   │   ├── _layout.tsx               # Fonts, i18n, PIN-lock gate, providers
│   │   ├── index.tsx                 # Splash -> onboarding or lock
│   │   ├── (onboarding)/
│   │   │   ├── _layout.tsx
│   │   │   ├── language.tsx
│   │   │   ├── welcome.tsx           # "This is not your fault"
│   │   │   └── set-pin.tsx
│   │   ├── lock.tsx                  # PIN + biometric unlock
│   │   ├── quick-check/[step].tsx    # Three taps: shared? demands? in danger?
│   │   ├── neutral.tsx               # Quick Exit destination
│   │   ├── threat-assistant.tsx
│   │   ├── privacy-checkup.tsx
│   │   ├── guardian.tsx              # Parent / guardian view
│   │   └── (tabs)/
│   │       ├── _layout.tsx           # Bottom tab bar
│   │       ├── home/index.tsx
│   │       ├── evidence/
│   │       │   ├── _layout.tsx
│   │       │   ├── index.tsx         # Evidence Vault
│   │       │   ├── new.tsx           # New evidence record
│   │       │   ├── [id].tsx          # Record detail
│   │       │   ├── timeline.tsx
│   │       │   └── fingerprint.tsx   # Fingerprinting demonstration
│   │       ├── action-plan/
│   │       │   ├── _layout.tsx
│   │       │   ├── index.tsx         # Platform -> SLCERT -> CCID steps
│   │       │   ├── report-hub.tsx
│   │       │   ├── complaint-pack.tsx
│   │       │   └── cases/
│   │       │       ├── index.tsx
│   │       │       └── [id].tsx
│   │       ├── support/
│   │       │   ├── _layout.tsx
│   │       │   ├── index.tsx
│   │       │   ├── resources.tsx
│   │       │   ├── trusted-circle/
│   │       │   │   ├── index.tsx
│   │       │   │   └── add.tsx
│   │       │   └── learn/
│   │       │       ├── index.tsx
│   │       │       ├── [lessonId].tsx
│   │       │       └── quiz.tsx
│   │       └── settings/index.tsx
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                   # Button, Card, Chip, Input, Toggle, DemoBadge
│   │   │   ├── layout/               # Screen, ScreenHeader (with Quick Exit), EmptyState
│   │   │   └── features/             # EvidenceCard, StepCard, CaseStatusPill, FingerprintAnimation
│   │   ├── theme/                    # colors, typography, spacing, radius
│   │   ├── i18n/
│   │   │   └── locales/              # en.json, si.json, ta.json
│   │   ├── db/                       # Schema, migrations, repositories
│   │   ├── store/                    # Zustand stores
│   │   ├── services/                 # hashing, threatAnalyzer, complaintPack, quickExit, auth, speech
│   │   ├── data/                     # Fictional sample data only
│   │   ├── hooks/
│   │   ├── utils/
│   │   └── types/
│   │
│   └── assets/
│       ├── fonts/                    # Noto Sans, Noto Sans Sinhala, Noto Sans Tamil
│       ├── illustrations/
│       └── lottie/
│
└── partner-dashboard/                # Planned; not started
```

### How the structure maps to the primary flow

| Proposal step | Where it lives |
|---|---|
| 1. Safe launch | `app/index.tsx`, `app/lock.tsx`, `app/(onboarding)/` |
| 2. Quick check | `app/quick-check/[step].tsx` |
| 3. Evidence vault | `app/(tabs)/evidence/` |
| 4. Fingerprint | `app/(tabs)/evidence/fingerprint.tsx` |
| 5. Action pack | `app/(tabs)/action-plan/` |
| 6. Trusted adult | `app/(tabs)/support/trusted-circle/` |
| 7. Progress and support | `action-plan/cases/`, `support/resources.tsx` |

Quick Exit is part of `ScreenHeader`, so it appears on every screen and
leads to `app/neutral.tsx`.

## Getting Started

### Prerequisites

-   Node.js (LTS) and npm.
-   The **Expo Go** app on an Android phone, or an Android emulator.

### 1. Clone the repository

``` bash
git clone <YOUR_REPOSITORY_URL>
cd hashguard/mobile-app
```

### 2. Install dependencies

``` bash
npm install
```

### 3. Run the application

``` bash
npx expo start
```

Scan the QR code with Expo Go, or press `a` to open an Android emulator.

### 4. Build an Android APK (optional)

``` bash
npx eas build --platform android --profile preview
```

### 5. Configure environment variables

The prototype needs no secrets. If environment variables are added
later, provide a safe `.env.example`. Never commit API keys,
credentials, personal data, or production secrets.

### 6. Use demonstration data

Use fictional, non-graphic sample data from `src/data/`. Do not use
real private messages, identifying details, or sensitive images in
screenshots, tests, or demonstrations.


## Demonstration Guide

A short demonstration video can follow this sequence:

1.  Introduce the problem of image-based abuse and the difficulty of
    safely preserving information and reporting it.
2.  Introduce HashGuard and its privacy-first approach.
3.  Show the compact Home screen and main navigation.
4.  Demonstrate the Evidence Vault and explain the on-device
    fingerprinting concept.
5.  Show the Evidence Timeline.
6.  Demonstrate the text-only Threat Assistant with a fictional message.
7.  Show the Privacy Check-up.
8.  Walk through the Safety Action Plan, Reporting Hub, complaint
    preview, and Case Tracker.
9.  Demonstrate the Trusted Circle, Support Resources, and Learning Hub.
10. Briefly introduce the partner web dashboard.
11. Close with the project's goal of making digital safety support more
    accessible and privacy-focused.

Clearly distinguish implemented interactions from simulated workflows
during the demonstration.

## Future Roadmap

The following roadmap describes possible future work. It is not a claim
that these capabilities are already available.

### Phase 1 --- Prototype refinement

-   Complete the main mobile user journeys.
-   Improve navigation consistency and interaction feedback.
-   Test the prototype with fictional data.
-   Review language, accessibility, and visual clarity.
-   Document which features are simulated.

### Phase 2 --- Technical validation

-   Define a safe on-device processing architecture.
-   Evaluate suitable fingerprinting methods with qualified specialists.
-   Design secure local evidence records and integrity checks.
-   Assess offline storage and synchronisation behaviour.
-   Define a minimal backend data model.
-   Conduct privacy and threat modelling.

### Phase 3 --- Partner and reporting workflows

-   Consult relevant local support and child-protection organisations.
-   Validate reporting routes and complaint formats.
-   Establish formal platform and partner integration requirements.
-   Define dashboard access roles and aggregate-data safeguards.
-   Establish procedures for maintaining support-resource information.

### Phase 4 --- Controlled pilot

-   Obtain legal, safeguarding, and security review.
-   Conduct usability testing with appropriate ethical safeguards.
-   Test on lower-end Android devices and weak connections.
-   Validate Sinhala, Tamil, and English content.
-   Run a limited, supervised pilot with qualified partner
    organisations.

### Phase 5 --- Evaluation and improvement

-   Measure usability and task completion.
-   Evaluate whether users understand the guidance.
-   Review privacy and security incidents.
-   Improve accessibility and support pathways.
-   Expand only when the required safeguards and partnerships are in
    place.

## Responsible Deployment

HashGuard addresses a sensitive area involving privacy, potential
exploitation, and minors. A real-world deployment must not proceed on
the basis of a visual prototype alone.

Before deployment, the project would require: - Legal review of relevant
Sri Lankan laws and reporting obligations. - Consultation with
child-protection specialists and relevant authorities. - A privacy
impact assessment and data-protection review. - Independent security
testing. - A clear retention and deletion policy. - Verified reporting
and support contacts. - A process for handling safeguarding concerns. -
Clear explanations of what the application can and cannot do. - Platform
agreements for any matching or takedown integration. - A plan for
accessibility, translation, maintenance, and incident response.

HashGuard should never guarantee that an image can be removed from every
platform or that a report will lead to a particular outcome. Its role is
to help users organise information, understand options, and reach
appropriate support.

## Team

**Team Nexio** - Sahas Abeygunarathne - Rashmi Abeysekera - Poojani
Danulya

**Institution:** University of Moratuwa

## Project Status

-   **Status:** Prototype / design concept
-   **Primary experience:** Mobile application
-   **Secondary experience:** Authorised partner web dashboard
-   **Demonstration data:** Fictional sample data only
-   **Production readiness:** Not production-ready; technical, legal,
    privacy, security, and safeguarding validation are required.

------------------------------------------------------------------------

**HashGuard (Sevana) --- Your Digital Safety Companion.**\
*Protect privacy. Preserve evidence. Find support.*
