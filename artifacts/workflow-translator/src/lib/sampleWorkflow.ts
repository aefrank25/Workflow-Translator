export const SAMPLE_INPUT = `We run a residential cleaning company with 6 staff. Jobs get scheduled through a mix of client texts, Instagram DMs, and phone calls. I (the owner) manage all of this in a shared Google Sheet that two of my team leads also edit — we're constantly overwriting each other's entries or missing rows. There's no confirmation sent to clients after they book, so we get calls the morning of asking if we're still coming.

Staff assignments happen over a WhatsApp group chat. If someone calls in sick, I'm scrambling to reassign and the client usually finds out last minute or not at all. We charge by job and clients pay via Venmo, cash, or Zelle — no invoices, no receipts, and no written agreement. A few clients have disputed prices after the fact and I had nothing to show them.

We don't have a formal re-booking or follow-up process. Some long-term clients just kind of stop scheduling and I only notice months later. We've never tracked which clients come back, how often, or what they spend. I have no idea which neighborhoods are most profitable or which staff members complete jobs fastest. When a client complains about quality, it goes to my personal phone and I handle it informally — nothing is logged and the same issues tend to repeat.`;

export const SAMPLE_OUTPUT = {
  processType: "Scheduling & Dispatch",
  primaryFailureMode: "Jobs are tracked in a shared spreadsheet edited by multiple people with no access controls, causing overwritten entries, missed assignments, and no confirmation loop for clients.",
  assumptions: [
    "Process is managed primarily by the business owner with minimal delegation",
    "No dedicated scheduling or job management software is currently in use",
    "Client relationships are handled entirely through informal channels with no CRM",
  ],
  outcomes: [
    "All booking requests and job assignments tracked in one scheduling tool, eliminating spreadsheet conflicts and missed entries",
    "Written invoices issued for every job with agreed pricing on record, removing the conditions that lead to client price disputes",
    "Complaints logged and assigned to a team lead for follow-up, making recurring quality issues visible and reducing the owner's direct involvement in every issue",
    "Lapsed client re-engagement becomes trackable once job history is centralized, allowing proactive outreach rather than noticing churn months later",
  ],
  analysisDerivation: [
    "Based on references to managing jobs in a shared Google Sheet edited by multiple people → inferred absence of a dedicated scheduling or job management system, and likely data integrity issues from concurrent edits",
    "Based on mention of staff assignments happening over a WhatsApp group chat → inferred that there is no formal dispatch or availability tracking in place",
    "Based on clients calling the morning of jobs to confirm → inferred that no booking confirmation is sent after scheduling",
    "Based on payment via Venmo, cash, and Zelle with no invoices or receipts mentioned → inferred the business has no formal billing process or financial paper trail",
    "Based on price disputes with clients and nothing to show them → inferred the absence of written agreements or documented pricing per job",
    "Based on long-term clients quietly stopping without the owner noticing for months → inferred no client retention tracking or re-engagement process exists",
  ],
  workflowSummary:
    "Based on the description, this appears to be a Residential Field Service workflow — specifically, a cleaning operations process for a small team — managed primarily through informal channels including messaging apps, phone calls, and a shared spreadsheet. The description suggests the process lacks a central system of record, which likely contributes to scheduling conflicts, missed client communication, and payment disputes. The absence of invoicing and written agreements is the most immediate operational and financial risk, as it leaves the business without recourse when clients challenge charges.",
  workflowStages: [
    {
      name: "Booking",
      goal: "Capture and confirm a scheduled cleaning job",
      entryTrigger: "Client contacts owner via any channel to request a job",
      exitCondition: "Job is logged with date, address, assigned staff, and a confirmation sent to client",
    },
    {
      name: "Dispatch",
      goal: "Assign the right staff to each job ahead of time",
      entryTrigger: "Job is confirmed and on the calendar",
      exitCondition: "Staff assignment is recorded and each team member has their schedule for the day",
    },
    {
      name: "Job Execution",
      goal: "Complete the cleaning job to the agreed standard",
      entryTrigger: "Staff arrive on site at the scheduled time",
      exitCondition: "Job is marked complete; any issues are logged before leaving the site",
    },
    {
      name: "Invoicing & Payment",
      goal: "Collect payment and issue a record of the transaction",
      entryTrigger: "Job is marked complete",
      exitCondition: "Payment received and a receipt or invoice record is created",
    },
    {
      name: "Quality & Retention",
      goal: "Resolve complaints and re-engage clients proactively",
      entryTrigger: "Job is closed or a complaint is received",
      exitCondition: "Complaint is logged and resolved; re-booking outreach sent within 30 days",
    },
  ],
  processFlow: [
    {
      stepNumber: 1,
      action: "Receive booking request from client",
      owner: "Owner",
      tool: "Text message, Instagram DM, or phone call",
      output: "Verbal or written booking request",
    },
    {
      stepNumber: 2,
      action: "Log the job in a scheduling or job management system",
      owner: "Owner / Team Lead",
      tool: "Field service management tool (e.g. Jobber, HouseCall Pro, or similar)",
      output: "Job record with date, address, service type, and client details",
    },
    {
      stepNumber: 3,
      action: "Send booking confirmation to client",
      owner: "Owner or system (if tool supports automation)",
      tool: "Email, SMS, or field service tool confirmation feature",
      output: "Confirmation message with date, time, and assigned team",
    },
    {
      stepNumber: 4,
      action: "Assign staff to the job",
      owner: "Owner / Team Lead",
      tool: "Scheduling view in field service tool, or messaging app",
      output: "Staff assignment recorded; team notified of their schedule",
    },
    {
      stepNumber: 5,
      action: "Carry out the cleaning job on site",
      owner: "Cleaning Staff",
      tool: "No system — completed manually on site",
      output: "Job completed; any issues noted verbally or informally",
    },
    {
      stepNumber: 6,
      action: "Log job completion and any client notes or quality issues",
      owner: "Team Lead",
      tool: "Job management tool or shared note (e.g. field service app notes)",
      output: "Job marked complete; issues recorded against job record",
    },
    {
      stepNumber: 7,
      action: "Send invoice to client",
      owner: "Owner",
      tool: "Invoicing tool (e.g. Wave, QuickBooks, or similar) or field service software invoicing",
      output: "Invoice sent with agreed amount and payment instructions",
    },
    {
      stepNumber: 8,
      action: "Record payment once received",
      owner: "Owner",
      tool: "Invoicing tool or manual record",
      output: "Payment marked as received; receipt issued to client",
    },
    {
      stepNumber: 9,
      action: "Handle any client complaints or quality issues",
      owner: "Owner",
      tool: "Phone or email (currently no dedicated logging channel)",
      output: "Issue resolved informally; no record created in current process",
    },
    {
      stepNumber: 10,
      action: "Reach out to clients who have not rebooked",
      owner: "Owner",
      tool: "Phone, text, or email (no automation currently in place)",
      output: "Re-engagement message sent; response tracked manually if at all",
    },
  ],
  gapsAndFrictionPoints: [
    {
      gap: "No booking confirmation is sent to clients after scheduling",
      whyItMatters:
        "Clients have no written record of their appointment, leading to day-of calls and no-shows. This erodes trust and creates avoidable rework for the owner. At 6 staff and growing, even one missed job per week represents significant lost revenue and reputational risk.",
      riskLevel: "High",
    },
    {
      gap: "Staff scheduling runs through WhatsApp group chat with no single source of truth",
      whyItMatters:
        "When a team member calls out sick, there is no fast way to identify available staff or reassign the job. Clients are notified late or not at all. This failure mode will increase in frequency as staff headcount grows and cannot be managed manually at scale.",
      riskLevel: "High",
    },
    {
      gap: "No written agreements, invoices, or receipts are issued for any job",
      whyItMatters:
        "Without a documented price agreement, the business has no recourse when clients dispute charges. Cash and Venmo payments leave no audit trail. This exposes the business to chargebacks, unpaid invoices, and loss of credibility with higher-value clients.",
      riskLevel: "High",
    },
    {
      gap: "Client complaints are handled informally over the owner's personal phone and never logged",
      whyItMatters:
        "Without a complaint log, the same quality issues repeat across jobs and staff because there is no mechanism to identify patterns, retrain staff, or communicate resolutions to clients. The owner becomes the single point of failure for every service issue.",
      riskLevel: "Medium",
    },
    {
      gap: "No retention tracking or re-booking outreach exists for lapsed clients",
      whyItMatters:
        "Long-term cleaning clients are the business's most profitable segment — they require no acquisition cost and book predictably. The current setup allows clients to silently lapse for months without any intervention, effectively burning recurring revenue that could be retained with a simple follow-up sequence.",
      riskLevel: "Medium",
    },
  ],
  recommendedSystemStructure: {
    systemType: "Field Service Management Software (e.g. Jobber, HouseCall Pro, or ServiceM8)",
    coreRecords: ["Client", "Job", "Invoice", "Staff Member", "Complaint"],
    requiredFields: [
      "Client: Name, Address, Phone, Email, Preferred Contact Method",
      "Job: Date, Service Type, Assigned Staff, Status, Duration, Notes",
      "Invoice: Amount, Line Items, Sent Date, Paid Date, Payment Method",
      "Staff Member: Role, Availability, Jobs Completed, Issues Logged",
      "Complaint: Job Reference, Issue Type, Reported By, Resolution, Date Closed",
    ],
    suggestedStatuses: [
      "Requested",
      "Confirmed",
      "Assigned",
      "In Progress",
      "Completed",
      "Invoiced",
      "Paid",
      "Disputed",
      "Complaint Open",
      "Complaint Resolved",
    ],
  },
  measurementSuggestions: [
    {
      metric: "Client Rebooking Rate",
      whyItMatters:
        "The share of clients who rebook within 60 days is the clearest indicator of service quality and retention health. A rate below 50% signals a systemic problem worth investigating before adding new clients.",
    },
    {
      metric: "Job Completion Rate (On Time, First Visit)",
      whyItMatters:
        "Tracks the percentage of jobs completed without reschedule, reassignment, or complaint. This is the operational baseline — everything from staff performance to scheduling quality rolls into this number.",
    },
    {
      metric: "Average Revenue per Client per Month",
      whyItMatters:
        "Helps identify high-value clients worth prioritizing for retention outreach and reveals whether upselling (e.g. deep cleans, add-on services) is working over time.",
    },
    {
      metric: "Invoice-to-Payment Cycle Time",
      whyItMatters:
        "The average number of days between invoice sent and payment received. Tracking this identifies slow-paying clients early and shows whether the payment method mix (Venmo vs. card vs. cash) affects collection speed.",
    },
    {
      metric: "Complaint Rate per Staff Member",
      whyItMatters:
        "Associates service quality issues with specific staff, making it possible to target retraining rather than applying blanket policy changes. A rate above 5% per staff member per month warrants a direct performance conversation.",
    },
    {
      metric: "Neighborhood Profitability",
      whyItMatters:
        "Revenue per job minus travel time and staff cost by geographic cluster. This informs which areas to prioritize for new client acquisition and which to deprioritize due to drive time eating into margins.",
    },
  ],
  firstThreeImprovements: [
    {
      recommendation:
        "Replace the shared Google Sheet with a dedicated field service management tool (e.g. Jobber, HouseCall Pro, or similar), and migrate existing client records into it within two weeks",
      whyFirst:
        "The shared spreadsheet with multiple editors is likely the root cause of missed entries, overwritten data, and the absence of a client confirmation loop. Based on the description, every other improvement — staffing, invoicing, complaints — depends on having a reliable job record. This is the foundation layer.",
      expectedImpact:
        "Reduces double-bookings and missed entries. Most field service tools include automated booking confirmations, which would likely reduce day-of client calls. Staff scheduling moves from a group chat to a structured view, reducing reassignment confusion.",
    },
    {
      recommendation:
        "Start issuing a written invoice for every job using an invoicing tool (e.g. Wave, which is free, or the invoicing feature built into a field service tool), and document agreed pricing before the job starts",
      whyFirst:
        "Based on the description, price disputes have already occurred and the business currently has nothing to show clients when challenged. This is the most direct legal and financial exposure in the current process. Formalizing invoicing costs little and immediately creates an audit trail.",
      expectedImpact:
        "Removes ambiguity around pricing by creating a written record for every job. Likely to reduce payment disputes over time. Card-based payment links through an invoicing tool may also reduce the time spent chasing Venmo or cash payments.",
    },
    {
      recommendation:
        "Create a simple complaint log — a Google Form or a notes field in your scheduling tool — and assign one team lead to follow up on every logged complaint within 48 hours",
      whyFirst:
        "Based on the description, complaints currently go to the owner's personal phone and are never recorded. This means the same quality issues likely repeat across jobs because there is no way to identify patterns or track whether issues were resolved.",
      expectedImpact:
        "Makes recurring quality issues visible within the first month of consistent logging. Allows the owner to delegate complaint handling rather than being the single point of contact. Clients who receive a follow-up are more likely to rebook.",
    },
  ],
};
