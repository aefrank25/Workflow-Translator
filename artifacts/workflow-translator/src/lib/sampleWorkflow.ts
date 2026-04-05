export const SAMPLE_INPUT = `We run a residential cleaning company with 6 staff. Jobs get scheduled through a mix of client texts, Instagram DMs, and phone calls. I (the owner) manage all of this in a shared Google Sheet that two of my team leads also edit — we're constantly overwriting each other's entries or missing rows. There's no confirmation sent to clients after they book, so we get calls the morning of asking if we're still coming.

Staff assignments happen over a WhatsApp group chat. If someone calls in sick, I'm scrambling to reassign and the client usually finds out last minute or not at all. We charge by job and clients pay via Venmo, cash, or Zelle — no invoices, no receipts, and no written agreement. A few clients have disputed prices after the fact and I had nothing to show them.

We don't have a formal re-booking or follow-up process. Some long-term clients just kind of stop scheduling and I only notice months later. We've never tracked which clients come back, how often, or what they spend. I have no idea which neighborhoods are most profitable or which staff members complete jobs fastest. When a client complains about quality, it goes to my personal phone and I handle it informally — nothing is logged and the same issues tend to repeat.`;

export const SAMPLE_OUTPUT = {
  workflowSummary:
    "This is a manually operated field service workflow — a Residential Cleaning Operations process — running entirely on informal communication channels with no system of record, no client confirmation loop, and no financial paper trail. The single biggest risk is operational chaos at scale: as job volume grows, the current approach guarantees missed appointments, disputed payments, and staff coordination failures that directly damage client retention and revenue.",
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
      tool: "Text / Instagram DM / Phone",
      output: "Verbal or written booking request",
    },
    {
      stepNumber: 2,
      action: "Log job in scheduling system",
      owner: "Owner / Team Lead",
      tool: "Field service software (e.g. Jobber, HouseCall Pro)",
      output: "Job record with date, address, service type, and client details",
    },
    {
      stepNumber: 3,
      action: "Send automated booking confirmation to client",
      owner: "System",
      tool: "Jobber / HouseCall Pro (automated SMS/email)",
      output: "Confirmation message with date, time, and assigned team",
    },
    {
      stepNumber: 4,
      action: "Assign staff to job",
      owner: "Owner / Team Lead",
      tool: "Field service software schedule view",
      output: "Staff assignment logged; team notified via app",
    },
    {
      stepNumber: 5,
      action: "Staff travel to and execute the job",
      owner: "Cleaning Staff",
      tool: "Job app (mobile check-in/out)",
      output: "Job started and completed timestamps recorded",
    },
    {
      stepNumber: 6,
      action: "Log any quality issues or client notes at job close",
      owner: "Team Lead",
      tool: "Field service app (job notes)",
      output: "Issue log attached to job record",
    },
    {
      stepNumber: 7,
      action: "Send invoice to client",
      owner: "Owner / System",
      tool: "Jobber invoicing or Wave",
      output: "Invoice sent via email or SMS with payment link",
    },
    {
      stepNumber: 8,
      action: "Record payment and issue receipt",
      owner: "Owner / System",
      tool: "Jobber / Wave / Stripe",
      output: "Payment marked as received; receipt sent to client",
    },
    {
      stepNumber: 9,
      action: "Handle complaints through logged channel",
      owner: "Owner",
      tool: "Field service app or email",
      output: "Complaint logged, resolution recorded, follow-up scheduled",
    },
    {
      stepNumber: 10,
      action: "Send re-booking outreach to lapsed clients",
      owner: "Owner / System",
      tool: "CRM automation (e.g. HouseCall Pro or Mailchimp)",
      output: "Re-engagement email or text sent; response tracked",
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
        "Implement Jobber or HouseCall Pro as the central scheduling and client management system, and migrate all existing client records into it within two weeks",
      whyFirst:
        "The Google Sheet with multiple editors is the root cause of missed entries, overwritten data, and no confirmation loop. Everything else — staffing, invoicing, complaints — depends on having a reliable job record. This is the foundation layer. Without it, the other improvements cannot function.",
      expectedImpact:
        "Eliminates double-bookings and missed entries within 30 days. Automated booking confirmations reduce day-of client calls by an estimated 70%. Staff see their assignments in a mobile app, removing WhatsApp as the dispatch channel.",
    },
    {
      recommendation:
        "Introduce a standardized invoice for every job using Jobber's built-in invoicing or Wave (free), and stop accepting Venmo and cash as primary payment methods",
      whyFirst:
        "The lack of written agreements and receipts is the most immediate legal and financial exposure. One disputed payment that escalates costs more than a month of the new software subscription. Formalizing payment also signals professionalism to clients, which directly improves rebooking intent.",
      expectedImpact:
        "Eliminates price disputes with a written record of agreed charges. Faster collection through card payment links versus chasing Venmo requests. Estimated 15–20% reduction in average invoice-to-payment cycle time within 60 days.",
    },
    {
      recommendation:
        "Create a simple complaint logging form (Google Form or Jobber job notes) and assign one team lead to close every logged complaint within 48 hours",
      whyFirst:
        "Complaints handled informally through the owner's personal phone are invisible to the business. Until they are logged, it is impossible to identify recurring issues, hold staff accountable, or show clients that feedback was acted on. This change costs nothing to implement and immediately reduces the owner's operational load.",
      expectedImpact:
        "Recurring quality issues become identifiable within 30 days of logging. Staff who generate disproportionate complaints are identifiable within 60 days. Client satisfaction scores (trackable via follow-up text after each job close) are expected to improve by one full point on a 5-point scale within 90 days.",
    },
  ],
};
