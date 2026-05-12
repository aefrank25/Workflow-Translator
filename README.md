# AI Opportunity Mapper

AI Opportunity Mapper is a web-based diagnostic tool that helps small businesses identify practical AI and automation opportunities from a business website and selected business priority.

Users enter a website URL, choose a priority, and receive a structured opportunity map with a business snapshot, top recommendation, prioritized opportunities, quick wins, and a starter roadmap.

## What it does

AI Opportunity Mapper helps answer:

- Where could AI or automation be useful first?
- Which opportunities are most practical?
- What business signal supports each recommendation?
- What is the likely pain point?
- How much impact could it have?
- How difficult might it be?
- How risky is it to automate or AI-assist?
- What should the business do first?

## Current version

The current version includes three result modes:

### Live Scan beta

Live Scan beta scans a limited set of public website pages when available, such as the homepage, about page, services or products page, FAQ/help/support page, and contact/booking/inquiry page.

It uses extracted website signals plus the user’s selected priority to generate a practical AI opportunity map.

### Demo results

The app includes curated demo examples for:

- Dental clinic
- Marketing agency
- Online boutique

These demos show what a high-quality opportunity map can look like for different business types.

### Prototype results

If a live scan fails or the user chooses not to use Live Scan, the app can generate prototype recommendations using URL patterns, selected priority, and business-type logic.

## Output

Each scan result includes:

- Business Snapshot
- Top Recommendation
- Prioritized Opportunity Cards
- Impact, Effort, Confidence, and Automation Risk scores
- Quick Wins
- 30-Day Starter Roadmap
- Expanded Opportunity Map notification signup

## Scoring model

Each opportunity is evaluated using four factors:

**Impact**  
How much the opportunity could improve time, cost, customer friction, manual work, or decision quality.

**Effort**  
How difficult the opportunity may be to implement based on workflow complexity, systems involved, setup, and human review needs.

**Confidence**  
How strongly the website signals, selected priority, and business type support the recommendation.

**Automation Risk**  
How risky it would be to automate or AI-assist the workflow based on sensitivity, customer impact, complexity, and need for human judgment.

## Human-in-the-loop approach

The app is designed to avoid over-automation. For customer-facing, health-adjacent, legal, financial, or sensitive workflows, recommendations emphasize staff review, approved templates, and human approval before anything is sent or acted on.

## Tech stack

- Lovable
- TanStack Start
- React
- TypeScript
- Tailwind CSS
- Firecrawl for Live Scan beta
- LLM-based analysis through server-side functions
- Resend audience capture for expanded analysis notifications

## MVP scope

This version does not include:

- User accounts
- Payment
- Saved scan history
- Full report export
- PDF downloads
- Persistent dashboard
- Full-site crawling
- Complete implementation planning

## Planned improvements

Planned future features include:

- Expanded Opportunity Map
- Deeper prioritization and sequencing
- Supporting evidence and signal breakdowns
- Exportable reports
- More detailed roadmap sections
- Saved reports or account-based access
- Paid full reports or expanded analysis options

## Why I built it

Many small businesses are interested in AI but do not know where to start. This project explores how AI can support practical business analysis by turning a website and business priority into a structured opportunity map.

The goal is to make AI adoption feel more specific, workflow-focused, and risk-aware instead of generic or hype-driven.

## Status

Live Scan beta is in progress. Demo and prototype modes are available for testing.
