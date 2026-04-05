export const SAMPLE_INPUT = `Leads come in through Instagram DMs, email, and sometimes people just call me directly. I usually reply manually when I remember to, but sometimes I forget to follow up for days or even weeks. I kind of track things in a notes app but it's not consistent — sometimes I write their name, sometimes their email, sometimes nothing. If someone is interested, I send them a price quote in a regular email. Then I wait to hear back. Most of the time I don't know if they even got it. Sometimes they ghost me and I don't chase them. I've been burned a few times by working on proposals when the person wasn't actually serious. I invoice through PayPal when we're ready to start and onboarding is basically just me sending them a Google Drive link. I don't track where my clients came from or how long it takes to close a deal.`;

export const SAMPLE_OUTPUT = {
  workflowSummary:
    "This is a manual, fragmented client acquisition and onboarding process with no centralized tracking, inconsistent follow-up, and no visibility into pipeline health or conversion rates. The primary issue is that leads are being lost to inaction and the business owner has no system of record.",
  workflowStages: [
    {
      name: "Lead Capture",
      goal: "Capture and log all incoming leads from every channel",
      entryTrigger: "A prospective client makes first contact via any channel",
      exitCondition: "Lead is logged with name, contact info, and source",
    },
    {
      name: "Lead Qualification",
      goal: "Determine if the lead is a viable potential client",
      entryTrigger: "Lead is logged in the system",
      exitCondition: "Lead is marked as Qualified or Disqualified with a note",
    },
    {
      name: "Proposal",
      goal: "Deliver a clear price quote and scope to the qualified lead",
      entryTrigger: "Lead is marked Qualified",
      exitCondition: "Proposal is sent and delivery is confirmed",
    },
    {
      name: "Follow-Up",
      goal: "Stay in contact with the lead until a decision is made",
      entryTrigger: "Proposal has been sent",
      exitCondition: "Lead says yes, no, or is archived after 3 touches",
    },
    {
      name: "Closing",
      goal: "Finalize the agreement and collect payment",
      entryTrigger: "Lead verbally confirms they want to proceed",
      exitCondition: "Invoice paid and project marked as Won",
    },
    {
      name: "Onboarding",
      goal: "Set the new client up for project success",
      entryTrigger: "Payment received",
      exitCondition: "Client has access to all required tools and assets",
    },
  ],
  processFlow: [
    {
      stepNumber: 1,
      action: "Receive lead inquiry",
      owner: "Owner",
      tool: "Instagram / Email / Phone",
      output: "Initial contact from prospect",
    },
    {
      stepNumber: 2,
      action: "Log lead in CRM",
      owner: "Owner",
      tool: "CRM (e.g. HubSpot Free, Notion, Airtable)",
      output: "Lead record with name, email, source, date",
    },
    {
      stepNumber: 3,
      action: "Send initial reply and qualify interest",
      owner: "Owner",
      tool: "Email / DM",
      output: "Response sent; qualification notes recorded",
    },
    {
      stepNumber: 4,
      action: "Mark lead as Qualified or Disqualified",
      owner: "Owner",
      tool: "CRM",
      output: "Lead status updated",
    },
    {
      stepNumber: 5,
      action: "Prepare and send proposal",
      owner: "Owner",
      tool: "Email + proposal template",
      output: "Proposal sent; logged with timestamp",
    },
    {
      stepNumber: 6,
      action: "Set follow-up reminder",
      owner: "Owner",
      tool: "CRM / Calendar",
      output: "Reminder set for 3-5 business days out",
    },
    {
      stepNumber: 7,
      action: "Follow up if no response",
      owner: "Owner",
      tool: "Email / DM",
      output: "Follow-up sent; status updated",
    },
    {
      stepNumber: 8,
      action: "Mark deal as Won or Lost",
      owner: "Owner",
      tool: "CRM",
      output: "Deal stage updated with outcome and reason",
    },
    {
      stepNumber: 9,
      action: "Send invoice",
      owner: "Owner",
      tool: "Invoice tool (Wave, QuickBooks, Stripe)",
      output: "Invoice sent and payment tracked",
    },
    {
      stepNumber: 10,
      action: "Onboard new client",
      owner: "Owner",
      tool: "Email + Google Drive / Notion",
      output: "Client access granted; project kickoff confirmed",
    },
  ],
  gapsAndFrictionPoints: [
    {
      gap: "No centralized lead tracking system",
      whyItMatters:
        "Leads are being forgotten and lost between channels. There is no single source of truth for who is in the pipeline.",
      riskLevel: "High",
    },
    {
      gap: "No structured follow-up process",
      whyItMatters:
        "Without scheduled follow-ups, deals go cold. The owner has already identified this as a recurring problem.",
      riskLevel: "High",
    },
    {
      gap: "No proposal delivery confirmation",
      whyItMatters:
        "The owner has no way to know if proposals were received, opened, or read. This creates false assumptions about pipeline status.",
      riskLevel: "Medium",
    },
    {
      gap: "No lead source attribution",
      whyItMatters:
        "Without tracking where leads come from, it is impossible to identify which channels are worth investing in.",
      riskLevel: "Medium",
    },
    {
      gap: "Informal invoicing and payment tracking",
      whyItMatters:
        "PayPal alone provides no contract trail. Disputes or missed payments are hard to resolve without a paper trail.",
      riskLevel: "Low",
    },
  ],
  recommendedSystemStructure: {
    systemType: "Lightweight CRM + Sales Pipeline",
    coreRecords: ["Contact", "Deal", "Proposal", "Invoice"],
    requiredFields: [
      "Contact: Name, Email, Phone, Source Channel",
      "Deal: Stage, Value, Created Date, Close Date",
      "Proposal: Sent Date, Amount, Status",
      "Invoice: Amount, Sent Date, Paid Date, Platform",
    ],
    suggestedStatuses: [
      "New Lead",
      "Contacted",
      "Qualified",
      "Proposal Sent",
      "Follow-Up",
      "Won",
      "Lost",
      "Archived",
    ],
  },
  measurementSuggestions: [
    {
      metric: "Lead-to-Proposal Rate",
      whyItMatters:
        "Shows how well leads are being qualified before a proposal is sent. A low rate may indicate weak inbound quality or poor messaging.",
    },
    {
      metric: "Proposal-to-Close Rate",
      whyItMatters:
        "Reveals how effective proposals are at converting interest into paid work. Below 30% warrants a proposal review.",
    },
    {
      metric: "Average Time to Close",
      whyItMatters:
        "Helps forecast revenue timing and identify where deals are stalling in the pipeline.",
    },
    {
      metric: "Lead Source Breakdown",
      whyItMatters:
        "Identifies which channels (Instagram, email, referral) produce the most valuable leads so budget and time can be directed accordingly.",
    },
    {
      metric: "Follow-Up Response Rate",
      whyItMatters:
        "Measures the effectiveness of follow-up messages and helps optimize timing and messaging format.",
    },
  ],
  firstThreeImprovements: [
    {
      recommendation:
        "Set up a free CRM (HubSpot Free or Notion pipeline template) and log every lead the same day it comes in",
      whyFirst:
        "You cannot improve what you cannot see. A system of record is the foundation for every other improvement. Without it, leads will keep falling through the cracks.",
      expectedImpact:
        "Eliminates forgotten leads. Within 30 days, full pipeline visibility. Estimated 20-30% improvement in lead-to-close rate from reduced drop-off.",
    },
    {
      recommendation:
        "Create a standardized follow-up sequence: Day 1, Day 4, Day 10 after sending a proposal, using calendar reminders or CRM tasks",
      whyFirst:
        "Most deals are lost not because the prospect said no, but because no one followed up. This is the highest-leverage behavior change with the lowest implementation cost.",
      expectedImpact:
        "Converts an estimated 15-25% of previously ghosted proposals into closed deals within the first 60 days.",
    },
    {
      recommendation:
        "Switch from PayPal invoicing to a dedicated invoicing tool (Wave, Stripe, or QuickBooks) and use a simple one-page contract for every engagement",
      whyFirst:
        "Professional invoicing builds client trust and creates a paper trail. A signed agreement reduces scope creep and payment disputes dramatically.",
      expectedImpact:
        "Faster payment cycles, fewer disputes, and a more professional client experience that improves referral likelihood.",
    },
  ],
};
