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
-   [Mobile Application Structure](#mobile-application-structure)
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
-   [Project Status](#project-status)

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

Everything below is implemented in the mobile app in `mobile-app/` and
runs fully on the device. The app makes no network requests of its own:
it only opens other apps (dialer, SMS, WhatsApp, share sheet, browser)
when the person taps a button.

### 1. Safe launch, PIN and lock

-   **Onboarding:** welcome ("This is not your fault"), language choice
    (Sinhala, Tamil or English) and PIN setup. The PIN can be skipped.
-   **PIN:** 4 digits, or 6 digits as a stronger option. Only a salted
    SHA-256 hash is kept, in the phone's secure storage (Android
    Keystore / iOS Keychain), never the PIN itself.
-   **Attempt limit:** 5 wrong PINs trigger a 30-second lockout, and
    each further round doubles the wait.
-   **Fingerprint or face unlock** where the phone supports it.
-   **Auto-lock:** immediately (default), after 1 minute or after 5
    minutes. Choosing a photo, sharing a PDF or opening SMS, WhatsApp or
    the dialer from the app does not lock it at once, but it still
    locks if the person is away for more than 10 minutes.

### 2. Emergency PIN

A second PIN for when someone forces the person to unlock the app. It
has the same length as the real PIN and looks identical on the lock
screen. The person chooses what it does:

-   **Open the Notes screen:** the app stays locked and the records are
    untouched.
-   **Delete everything:** quietly deletes records, photos, contacts and
    the profile, then opens an empty app. In that session Settings hides
    the Emergency PIN option.

Confirming the current PIN in Settings accepts only the real PIN, so the
emergency PIN can never be triggered by accident there.

### 3. Home

A short greeting (with an optional nickname), four quick actions (Quick
Safety Check, Threat Assistant, Preserve Evidence, Privacy Check-up),
recent activity and a link to support.

### 4. Quick Safety Check

Three questions (has something been shared or threatened? is someone
demanding something? do you feel unsafe right now?). Answers are not
saved. The result screen gives calm next steps, and if the person feels
unsafe it shows an urgent card with **Call 119** first.

### 5. Evidence Vault, photos and fingerprints

-   **Add Evidence** in five steps: intro, record type, a non-sensitive
    description with optional photos, fingerprint, review and save.
-   **Photos:** up to 10 per record, from the system photo picker (no
    gallery permission needed) or the camera.
    -   Each original file gets a **SHA-256 fingerprint** when it is
        picked, checked again just before saving.
    -   The photo is then **encrypted with AES-256-GCM** into the app's
        private folder. The key is kept in secure storage, the picker's
        temporary copy is deleted, and photos are decrypted only while
        they are on screen.
-   **Record fingerprint:** SHA-256 over the record type, description,
    each photo's hash and the time. Changing anything changes it. The
    "Fingerprint" screen shows this live with editable text.
-   **Record details:** view, add or remove photos, see every
    fingerprint, and export a PDF report.
-   **Timeline:** every record, photo, report and status change is
    logged automatically and can be filtered.

### 6. PDF reports

-   A report can be made for **one record** or for a **case** (all its
    linked records). It contains the details, dates, every fingerprint
    and a plain explanation of how fingerprints show nothing was changed.
-   **The app asks every time whether to include photos**, because they
    may be sensitive. If they are left out, the report says how many
    were kept back.
-   The PDF opens the phone's share sheet, so the person chooses who
    receives it. The temporary file is deleted afterwards.
-   Everything the person typed is HTML-escaped before it goes into the
    report.

### 7. Threat Assistant

Paste a worrying message to check it for warning signs, on the device.

-   **14 kinds of warning sign:** threats to share or expose (sextortion),
    violence, self-harm, requests for private images, money or gift-card
    demands, OTP or password requests, prize and job scams, fake police
    or bank messages, grooming, harassment and stalking, secrecy, time
    pressure, guilt and manipulation, and suspicious links.
-   **Languages:** English, Singlish, Sinhala script, Tamil script and
    Tanglish. Disguised spellings such as `n00des` or `p@y` are caught.
-   **Result:** a risk level (no signs, be careful, warning signs, high
    risk). Each sign shows its explanation and **the exact words that
    triggered it**. Violence or self-harm shows an urgent box with
    **Call 119** and **Call 1926**.
-   It is rule-based, works offline, and is clearly labelled as a guide
    that can miss things, not a legal decision.

### 8. Action Plan

-   **Safety Plan:** five calm next steps, with ticks saved on the device.
-   **Reporting:** three routes (platform report, local support service,
    formal complaint).
-   **Report pack:** choose which records to include, then **create a PDF
    case report** or **copy the report text**. Either one saves the
    report as a case. Nothing is submitted automatically.
-   **Cases:** the person tracks each case's status themselves (Ready,
    Awaiting response, Resolved) and can export a case report at any
    time.

### 9. Support

-   **Trusted Circle:** contacts with name, relationship, preferred
    contact method and an optional phone number. Sri Lankan numbers such
    as `077 123 4567` are converted to `+94…`. Each contact has **Call**
    and **Message**.
-   **Message screen:** three ready-made, editable messages, opened in
    **SMS** or **WhatsApp** with the text filled in, or copied. Nothing
    is sent until the person presses send in that app.
-   **Helplines in Sri Lanka** with tap-to-call and the source of each
    number (checked 27 Nov 2026):

    | Number | Service | Source |
    |---|---|---|
    | 119 | Police emergency | Sri Lanka Police |
    | 1929 | Child protection helpline (NCPA), free, 24 hours, three languages | National Child Protection Authority |
    | 1938 | Women's helpline, free, 24 hours, three languages | Ministry of Women and Child Affairs (National Committee on Women) |
    | 101 | Sri Lanka CERT, cyber incidents; also `report@cert.gov.lk` | Sri Lanka CERT |
    | 1926 | Mental health helpline, 24 hours; WhatsApp 075 555 1926 | National Institute of Mental Health |

    Sumithrayo and the police Computer Crime division are left out until
    a current official number is confirmed (sources disagree). Numbers
    should be re-checked before each release (`src/data/helplines.ts`).
-   **Guides** and a page **for parents and trusted adults** on how to
    respond calmly.
-   **Learning:** four short lessons, each with a one-question quiz.

### 10. Privacy Check-up

Five everyday privacy habits with a short tip each; ticks and progress
are saved on the device.

### 11. Quick Exit and discreet use

-   **Shake the phone** (can be turned off), or tap Quick Exit on the
    lock screen or in Settings: the app jumps to a plain "Notes"
    shopping list and locks. Holding the "Notes" title goes back to the
    PIN screen.
-   **Screenshots blocked** (on by default): screenshots and recordings
    come out black on Android, and the app is blank in the recent-apps
    view. On iOS content is hidden in recordings and the app switcher is
    blurred.
-   The launcher name is "Sevana", not HashGuard.

### 12. Settings

Profile (optional nickname), change PIN, app lock, fingerprint unlock,
auto-lock, emergency PIN, Quick Exit, block screenshots, language, text
size (follows the phone), theme, about, storage encryption status,
**load demo data** (fictional records, labelled "Sample data") and
**delete all my data**.

### 13. Languages

The whole app is available in **Sinhala, Tamil and English**, with Noto
Sans Sinhala and Noto Sans Tamil fonts and adjusted line heights.
Changing language restarts the app so every screen and font switches.
Only the decoy Notes screen stays in English on purpose. The Sinhala and
Tamil texts, and the threat-phrase lists, are drafts that need review by
native speakers before real use.

## Key User Journey

1.  **Open the app:** a calm splash screen, then the PIN.
2.  **Check the situation:** the Quick Safety Check or the Threat
    Assistant with the message they received.
3.  **Preserve evidence:** a private record with photos, sealed with a
    fingerprint.
4.  **Plan next steps:** the Safety Plan.
5.  **Prepare a report:** the Report pack creates a PDF case report the
    person can share with a platform, a support service or the police.
6.  **Track it:** the case status in Cases.
7.  **Reach support:** message a trusted contact, or call a helpline.
8.  **Stay safe afterwards:** Learning and the Privacy Check-up.

At every stage, the person decides what is recorded and what is shared.
If someone walks in, a shake hides the app; if someone forces them to
unlock it, the emergency PIN protects them.

## Mobile Application Structure

### Main navigation

| Tab | Contents |
|---|---|
| Home | Greeting, quick actions, recent activity |
| Evidence | Evidence Vault, record details, timeline, fingerprint explainer |
| Action Plan | Safety Plan, Reporting, Report pack, Cases |
| Support | Trusted Circle, Resources and helplines, Learning |
| Settings | Security, privacy, language, data |

### Other screens

Splash, welcome, language, PIN setup, lock screen, Quick Safety Check,
Threat Assistant, Privacy Check-up, add evidence, message a contact,
add or edit contact, lesson and quiz, for trusted adults, profile,
about, auto-lock, emergency PIN, and the decoy Notes screen.

## Companion Web Dashboard

The web dashboard is a secondary interface intended for authorised
partner organisations. It is not the main user-facing application.

A frontend prototype is built in `partner-dashboard/` (Vite, React,
TypeScript) with 15 pages from the Figma design: overview, threat
intelligence, reports and cases, geographic insights, safety programmes,
awareness campaigns, resource library, organisation, team, audit logs,
notifications, settings, help and profile. All data is fictional and
aggregated, sign-in is a demo, and it is not connected to the mobile
app.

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

Privacy is a foundational requirement, not an optional feature. This is
what the current app does, and what still needs work.

### What the app does today

| Protection | How |
|---|---|
| Nothing leaves the phone | No accounts, servers, analytics or crash reporting. The app only opens other apps when the person taps a button. |
| Encrypted database | SQLCipher (`expo-sqlite` with `useSQLCipher`) with a random 256-bit key created on first run and kept in secure storage. The key is applied before anything is read. Data from an older plain database is moved across once, then the plain file is deleted. Active in installed builds; Expo Go and the web preview have no SQLCipher, and Settings says so. |
| Encrypted photos | AES-256-GCM, key in secure storage, stored in the app's private folder; works in Expo Go too. |
| PIN | Salted SHA-256 in secure storage; attempt limit with growing lockout. |
| Emergency PIN | Opens a decoy screen or wipes all data; same length and checks as the real PIN. |
| Screen privacy | Screenshots, screen recording and the recent-apps preview are blocked by default. |
| Quick Exit | Shake or tap to jump to a harmless Notes screen and lock. |
| No backups to the cloud | `android.allowBackup` is off. |
| Fewer permissions | Gallery, storage and microphone permissions are blocked; the photo picker needs none. Camera permission is asked only when "Take photo" is used. |
| Delete everything | "Delete all my data" removes records, photos, contacts, profile and PIN, then compacts the database file. |
| Consent | Nothing is sent automatically: messages, calls and PDFs always go through the person's own action. Photos in reports are opt-in each time. |

### Things to keep in mind

-   **Fingerprints are still sensitive data.** A hash should not be
    treated as anonymous; it can be linkable.
-   **SHA-256 is exact.** It shows a file has not changed, but it does
    not match edited or re-compressed copies. Platform matching systems
    such as StopNCII use perceptual hashes (for example PDQ); evaluating
    one is future work.
-   **The Threat Assistant is rule-based** and can miss threats or flag
    harmless text. It is presented as a guide only.
-   **A determined attacker with full access to an unlocked phone** can
    still see what is on screen. Quick Exit and the emergency PIN reduce
    risk; they cannot guarantee safety against monitoring software.

### Child safety and safeguarding

Because the app may be used by minors, real deployment requires
specialist child-protection review, age-appropriate content, carefully
designed escalation guidance, and clear processes for responding to
safeguarding concerns.

### Safe prototype data

All demonstrations, screenshots, test records and sample messages must
be fictional and non-graphic. Use **Settings → Load demo data**, which
adds records labelled "Sample data". Do not use real intimate images or
ask anyone to upload them.

## High-Level Technical Concept

The proposal describes three connected parts.

### Mobile application

Implemented: user-facing guidance, encrypted local evidence and photo
storage, on-device SHA-256 fingerprinting, PDF report preparation, and
the privacy, security and support features described above. It works
fully offline.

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

### Working in the current app

-   Complete mobile app in Sinhala, Tamil and English, built as an
    installable Android APK.
-   PIN lock, biometric unlock, auto-lock and emergency PIN.
-   Encrypted on-device database and encrypted photo storage.
-   Evidence records with photos, SHA-256 fingerprints and a timeline.
-   PDF reports for records and cases, shared by the person.
-   Rule-based, multilingual Threat Assistant.
-   Safety Plan, report pack and self-tracked cases.
-   Trusted contacts with SMS, WhatsApp and calls; verified helplines
    with tap-to-call.
-   Learning lessons, Privacy Check-up, guidance for trusted adults.
-   Quick Exit, screenshot blocking and a discreet launcher name.
-   Partner dashboard frontend (15 pages, fictional data).

### Not built (and not claimed)

-   Matching fingerprints against social platforms, or automatic
    takedown.
-   Submitting reports to platforms, police, CERT or other authorities
    (reports are shared by the person themselves).
-   Official case-status updates (statuses are set by the person).
-   An AI / machine-learning threat model (the assistant is rule-based).
-   A backend or any link between the app and the partner dashboard.
-   Encrypted backup and restore.
-   Legally validated evidence preservation.
-   Independent security testing.

### Important limits of fingerprint matching

Fingerprint matching is useful only within systems that support it. It
is most useful for known copies and may not detect altered or
transformed versions. Where a platform does not participate, people rely
on its reporting process or an appropriate legal or support route.

## Accessibility and Inclusivity

-   Sinhala, Tamil and English throughout, with suitable fonts and line
    heights.
-   Plain, blame-free language and short steps.
-   Text follows the phone's text-size setting.
-   Screen-reader labels on buttons, toggles, checkboxes and the PIN
    pad.
-   Large touch targets and readable contrast.
-   Works fully offline.

Still to do: a full screen-reader pass with TalkBack and VoiceOver,
testing on low-end Android phones, and testing with real users.

## Design System

The mobile UI follows the HashGuard Figma file: a soft pastel pink,
lavender, white and purple system.

### Colours

| Element | Value |
|---|---|
| Primary (buttons, active tab, links) | `#7452C8` |
| Headings, wordmark | `#493783` |
| Background | `#FFFCFF` |
| Logo gradient | `#F8D4E8` → `#E5D9FF` |
| Logo letter | `#7250C5` |
| Success / warning / danger | soft mint, peach and rose tones |

### Typography and components

-   **Fonts:** Manrope for English, Noto Sans Sinhala and Noto Sans Tamil
    for the other languages; an italic serif "H" for the logo.
-   **Components:** cards, chips, list rows, toggles, segmented tabs,
    filter pills, progress bars, gradient buttons, toasts and a custom
    bottom tab bar (`src/components`).
-   **Theme tokens** for colours, type, spacing, radius and shadows in
    `src/theme`.

### App icon

The launcher icon, Android adaptive icon (including a monochrome layer
for themed icons), splash screen and favicon are all generated from the
logo and live in `mobile-app/assets/images`.

## Mobile Tech Stack

| Area | Choice | Purpose |
|---|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19, TypeScript | One codebase, Android-first |
| Navigation | Expo Router (file-based) | Folders map to the five tabs |
| State | Zustand | Auth, data and profile stores |
| Database | `expo-sqlite` with SQLCipher | Encrypted records, timeline, cases, contacts, photo details |
| Secrets | `expo-secure-store` | PIN hash, emergency PIN, database and photo keys |
| Crypto | `expo-crypto` | SHA-256 fingerprints, AES-256-GCM photo encryption |
| Files | `expo-file-system` | Encrypted photo vault, PDF output |
| Photos | `expo-image-picker` | System photo picker and camera |
| PDF | `expo-print`, `expo-sharing` | Create the report and open the share sheet |
| Biometrics | `expo-local-authentication` | Fingerprint or face unlock |
| Quick Exit | `expo-sensors` (accelerometer) | Shake detection |
| Screen privacy | `expo-screen-capture` | Blocks screenshots and recent-apps preview |
| Reaching out | `expo-sms`, `expo-clipboard`, React Native `Linking` | SMS, WhatsApp, calls, copy |
| Languages | `i18next`, `react-i18next` | Sinhala, Tamil, English |
| Fonts | `@expo-google-fonts` (Manrope, Noto Sans Sinhala, Noto Sans Tamil) | Reliable script rendering |
| Graphics | `react-native-svg` | Figma icons and gradients |
| Testing | Jest (`jest-expo`) | 121 unit tests |
| Builds | EAS Build | Installable Android APK |

## Repository Structure

``` text
hashguard/
├── README.md
├── docs/
│   └── Nexio_Artemia_Proposal.pdf
│
├── mobile-app/
│   ├── app/                          # Screens (Expo Router: folders = routes)
│   │   ├── _layout.tsx               # Fonts, i18n, lock gate, auto-lock, Quick Exit, screen privacy
│   │   ├── index.tsx                 # Splash
│   │   ├── (onboarding)/             # welcome, language, set-pin
│   │   ├── lock.tsx                  # PIN + biometric unlock (+ emergency PIN)
│   │   ├── quick-check/[step].tsx    # Quick Safety Check
│   │   ├── threat-assistant.tsx
│   │   ├── privacy-checkup.tsx
│   │   ├── guardian.tsx              # For parents and trusted adults
│   │   ├── emergency-pin.tsx
│   │   ├── auto-lock.tsx
│   │   ├── profile.tsx
│   │   ├── about.tsx
│   │   ├── neutral.tsx               # Quick Exit decoy ("Notes")
│   │   └── (tabs)/
│   │       ├── home/
│   │       ├── evidence/             # vault, new, [id], timeline, fingerprint
│   │       ├── action-plan/          # safety plan, report-hub, complaint-pack, cases/
│   │       ├── support/              # trusted-circle/ (index, add, message), resources, learn/
│   │       └── settings/
│   │
│   ├── src/
│   │   ├── components/               # ui/, layout/, features/
│   │   ├── theme/                    # colours, typography, spacing, radius, shadows
│   │   ├── i18n/                     # i18next setup, language switch, locales/en|si|ta.json
│   │   ├── db/                       # schema, migrations, SQLite/SQLCipher client, repositories
│   │   ├── store/                    # Zustand: auth, data, profile
│   │   ├── services/                 # auth, attachments, fileVault, report, exportReport,
│   │   │                             # threatAnalyzer, quickExit, lockGuard, secureStorage
│   │   ├── hooks/                    # useQuickExit, useScreenPrivacy, useReportExport
│   │   ├── data/                     # helplines, lessons, guides, labels, demo data
│   │   ├── utils/                    # phone numbers, reaching out, dialogs, formatting
│   │   └── types/
│   ├── assets/                       # images (icon, splash), icons (Figma SVGs), fonts
│   ├── app.json                      # Expo config (name "Sevana", plugins, icons)
│   └── eas.json                      # Build profiles
│
└── partner-dashboard/                # Vite + React web dashboard (see its README)
```

Platform-specific files use the `.web.ts` suffix (for example
`db/client.web.ts`), so the web preview uses localStorage instead of
SQLite and the browser's print dialog instead of the share sheet.

## Getting Started

### Install the app (no setup needed)

Download and install the latest Android APK from the EAS build page of
the project (`@sahas_20/hashguard`). If Android warns about unknown
apps, allow installs from your browser for that file.

### Run from source

Prerequisites: Node.js (LTS) and npm, and the **Expo Go** app on an
Android phone or an emulator.

``` bash
git clone https://github.com/Sahas-sass/HashGuard.git
cd HashGuard/mobile-app
npm install
npx expo start          # scan the QR code with Expo Go, or press "a" / "w"
```

In Expo Go, database encryption is not available (Settings shows
"Off"), and shaking the phone also opens Expo's developer menu. Both
work correctly in an installed build.

### Tests

``` bash
npx tsc --noEmit        # type check
npx jest                # 121 unit tests
```

The tests cover the PIN and emergency PIN rules, auto-lock timing, the
SQLite and SQLCipher clients (with a real SQLite engine), the data
stores, PDF report HTML, the threat analyzer (with messages in every
supported language, plus harmless ones), phone-number parsing, shake
detection, and that every English text exists in Sinhala and Tamil.

### Build an Android APK

``` bash
npx eas-cli login
npx eas-cli build --platform android --profile preview      # installable APK
npx eas-cli build --platform android --profile production   # Play Store bundle (AAB)
```

### Partner dashboard

``` bash
cd ../partner-dashboard
npm install
npm run dev             # http://localhost:5173 (any email and password)
```

### Environment variables

The app needs no secrets or environment variables. Never commit API
keys, credentials, personal data or signing keys.

## Demonstration Guide

1.  Install the APK, go through onboarding and set a PIN.
2.  **Settings → Load demo data** so every screen has fictional content.
3.  Show Home, the Quick Safety Check and the Threat Assistant with a
    fictional threatening message (try one in Sinhala or Tamil too).
4.  Add a record with a harmless photo, show its fingerprint, then
    export a PDF.
5.  Show the Report pack, Cases, Trusted Circle (SMS / WhatsApp) and the
    helplines.
6.  Show the security features: shake for Quick Exit, the emergency PIN,
    screenshot blocking and storage encryption "On".
7.  Switch language to Sinhala or Tamil.
8.  Briefly show the partner dashboard.

Always use fictional, non-graphic content in demonstrations.

## Future Roadmap

### Done

-   All main mobile journeys, in three languages.
-   Real PIN, lock, emergency PIN and auto-lock.
-   Encrypted database and photos; screenshot blocking.
-   Evidence with photos, fingerprints and PDF reports.
-   Messaging trusted contacts and verified helplines.
-   Installable Android build with app icon.

### Next

-   Encrypted backup and restore.
-   Screen-reader and low-end-device testing.
-   Native-speaker review of Sinhala and Tamil texts and threat phrases.
-   Confirm the remaining helpline numbers.
-   Automated end-to-end tests (for example Maestro).

### Later

-   Evaluate perceptual hashing (for example PDQ) with specialists.
-   Privacy-preserving way to share a case with a partner organisation
    (for example an encrypted case file the person hands over).
-   Consult local support and child-protection organisations; validate
    reporting routes and report formats.
-   Legal, safeguarding and security review, then a supervised pilot.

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

-   **Status:** Working prototype. The mobile app is feature-complete
    for demonstration and installable as an Android APK.
-   **Primary experience:** Mobile application (Sinhala, Tamil, English).
-   **Secondary experience:** Partner web dashboard (frontend, fictional data).
-   **Demonstration data:** Fictional sample data only.
-   **Production readiness:** Not production-ready. Native-speaker,
    legal, privacy, security and safeguarding review are still required.

------------------------------------------------------------------------

**HashGuard (Sevana) --- Your Digital Safety Companion.**\
*Protect privacy. Preserve evidence. Find support.*
