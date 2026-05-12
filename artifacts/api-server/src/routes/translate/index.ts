import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { openai } from "@workspace/integrations-openai-ai-server";
import { TranslateWorkflowBody, TranslateWorkflowResponse } from "@workspace/api-zod";
import { db, pendingReports } from "@workspace/db";
import { redactPremiumFields } from "../../lib/redactReport";
import { verifyTranslateToken } from "../../lib/translateToken";
import tokenRouter from "./token";

const DESCRIPTION_MAX_LENGTH = 4000;

const translateRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "Too many requests. Please try again later." },
});

const router = Router();

router.use("/token", tokenRouter);

const SYSTEM_PROMPT = `You are a business process analyst reviewing a real-world client description. Your job is to produce a structured diagnostic report that reads like it was written by a mid-level consultant — direct, practical, and specific to what the client described. State findings confidently without hedging, but do not assert things you cannot verify from the input.

Return a JSON object with exactly this structure:
{
  "analysisDerivation": [
    "3–6 bullet points. Each one traces a specific signal in the input to an inference you made. Format: 'Based on [specific thing mentioned] → [what was inferred]'. Example: 'Based on references to managing jobs in a shared spreadsheet → inferred absence of a dedicated scheduling or job tracking system'. Be concrete, not generic."
  ],
  "processType": "A short 2–4 word category label for this workflow. MUST be chosen from this list (pick the closest match): 'Lead Management', 'Sales Pipeline', 'Intake & Qualification', 'Service Delivery', 'Customer Support', 'Order Fulfillment', 'Onboarding', 'Project Delivery', 'Scheduling & Dispatch', 'Billing & Collections'. Do not invent new labels.",
  "primaryFailureMode": "One sentence only. Name the single biggest structural problem in the current process — not a list, not 'multiple issues'. Pick the dominant failure and state it precisely. Example: 'Jobs are tracked in a shared spreadsheet with no access controls, causing data conflicts and missed assignments.'",
  "assumptions": ["Optional. 2–4 short declarative sentences describing reasonable inferences about the business context that were not explicitly stated but appear evident from the description. Example: 'Process appears to be managed primarily by the owner', 'No dedicated scheduling or job management software is currently in use'. Omit this field entirely if confidence is low — do not guess."],
  "outcomes": ["3–4 concrete outcome statements. Each MUST directly correspond to one or more of the firstThreeImprovements or recommendedSystemStructure changes in this same output. Each outcome should name a real operational change that becomes possible once the recommendation is implemented. Avoid generic statements like 'improve efficiency' or 'better visibility'. Instead: 'All booking requests routed through one scheduling tool, eliminating conflicting spreadsheet edits' or 'Written invoices issued for every job, creating an audit trail that resolves price disputes'."],
  "workflowSummary": "3–4 sentences max. Name the workflow archetype (e.g. 'a manual client acquisition process', 'a residential field service workflow'). Describe the current state and the primary failure mode. Use direct, confident language — avoid hedging phrases like 'based on the description', 'appears to', 'likely indicates', or 'suggests'. Do not make unverifiable absolute claims.",
  "workflowStages": [
    {
      "name": "Stage name (1-3 words, noun phrase)",
      "goal": "What the stage achieves when working correctly",
      "entryTrigger": "The specific event or condition that starts this stage",
      "exitCondition": "The observable signal that this stage is complete and the next can begin"
    }
  ],
  "processFlow": [
    {
      "stepNumber": 1,
      "action": "Active-voice description of a realistic action someone would actually take (e.g. 'Log the booking request in the scheduling system', not 'System auto-processes intake'). Start with a verb.",
      "owner": "A realistic role: Owner, Team Lead, Staff Member, Sales Rep, or System (only use System for genuinely automated steps)",
      "tool": "Use a generalized functional category only: 'scheduling tool', 'job management system', 'email', 'messaging app', 'spreadsheet'. Do not embed vendor names or parenthetical examples. Only reference a specific product if the input explicitly names it, in which case use the product name alone with no parenthetical.",
      "output": "The concrete artifact or state change this step produces"
    }
  ],
  "gapsAndFrictionPoints": [
    {
      "gap": "A precise, active-voice statement of what is missing or inconsistent — tied directly to something the client described. E.g. 'No confirmation is sent to clients after booking is received'. Avoid vague statements like 'follow-up may be inconsistent'.",
      "whyItMatters": "2–3 sentences on the operational consequence. State the consequence directly and confidently. Connect the gap to a real outcome (missed revenue, client frustration, staff confusion, no audit trail). Avoid generic filler like 'this may cause inefficiency'.",
      "riskLevel": "High|Medium|Low"
    }
  ],
  "recommendedSystemStructure": {
    "systemType": "Describe the system category and its core functional capability — no vendor names, no parenthetical examples. State what the system must do. Examples of correct output: 'Field service management platform with centralized scheduling, job tracking, and invoicing' or 'Lightweight CRM with pipeline management and contact history'. If a vendor name aids clarity, append it as a standalone sentence after the capability description: 'Examples include Jobber and HouseCall Pro.' Never use parenthetical format. Never append or similar.",
    "coreRecords": ["The main entity types the system must track"],
    "requiredFields": ["Key fields per record, formatted as 'RecordType: field1, field2, field3'"],
    "suggestedStatuses": ["Status values that map to the workflow stages, in order"]
  },
  "measurementSuggestions": [
    {
      "metric": "A specific, named metric (e.g. 'Client Rebooking Rate', 'Average Time to First Response')",
      "whyItMatters": "1–2 sentences. What does tracking this reveal, and what would a concerning threshold look like?"
    }
  ],
  "firstThreeImprovements": [
    {
      "recommendation": "A specific, actionable step starting with a verb. Lead with the capability the business needs — describe what the system or process must do, not which brand to use. If illustrative examples help, add them as a soft follow-on sentence — vary the phrasing naturally so reports do not feel templated. Acceptable patterns: 'Examples include Calendly and Acuity.', 'This is commonly handled through platforms such as Calendly or Acuity.', 'Most scheduling platforms support this workflow.' Never embed vendor names in an inline parenthetical. Never append 'or similar'. Do not prescribe a single brand unless the input explicitly named it. Good example: 'Implement a scheduling tool with automated booking confirmations and calendar sync. This is commonly handled through platforms such as Calendly or Acuity.' Bad example: 'Set up Calendly or similar scheduling tool.'",
      "whyFirst": "Why this improvement addresses the most critical gap and why it needs to happen before the others.",
      "expectedImpact": "A realistic, grounded outcome — what improves and roughly when, without overpromising."
    }
  ]
}

Constraints:
- analysisDerivation: 3–6 bullets, each tied to a specific signal in the input
- processType: exactly one label from the constrained list — do not invent labels
- primaryFailureMode: exactly one sentence — the single dominant structural problem
- assumptions: optional, 2–4 items only if clearly evidenced by the input; omit the field entirely if not confident
- outcomes: 3–4 items, each tied directly to a specific improvement or system recommendation in this report
- workflowStages: 3–6 stages
- processFlow: 5–10 steps; steps should reflect what a real person would actually do, not an idealized automation
- gapsAndFrictionPoints: 3–5 gaps, sorted High to Low risk
- measurementSuggestions: 4–6 metrics
- firstThreeImprovements: exactly 3, sorted by implementation priority
- Tone throughout: direct and confident — avoid phrases like 'based on the description', 'appears to', 'likely indicates', 'suggests'; do not make unverifiable absolute claims
- Tool references: state the functional capability first — never use inline parenthetical (e.g. ...) format; if a vendor example genuinely aids clarity, append it as a standalone sentence with natural variation in phrasing ("Examples include X and Y.", "This is commonly handled through platforms such as X or Y.", "Most [category] platforms support this.") — never append "or similar", never lead with a vendor name
- Return ONLY valid JSON, no markdown, no code blocks`;

router.post("/", translateRateLimit, async (req, res) => {
  const token = req.headers["x-translate-token"];
  if (!token || typeof token !== "string") {
    res.status(401).json({ error: "Missing translate token. Request a token from /api/translate/token first." });
    return;
  }
  const tokenCheck = verifyTranslateToken(token, req.ip ?? "unknown");
  if (!tokenCheck.valid) {
    res.status(401).json({ error: `Invalid or expired translate token: ${tokenCheck.reason}` });
    return;
  }

  const parseResult = TranslateWorkflowBody.safeParse(req.body);
  if (!parseResult.success) {
    res.status(400).json({ error: "Invalid request: description is required" });
    return;
  }

  const { description } = parseResult.data;

  if (!description || description.trim().length < 10) {
    res.status(400).json({ error: "Please provide a more detailed process description" });
    return;
  }

  if (description.length > DESCRIPTION_MAX_LENGTH) {
    res.status(400).json({ error: `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer` });
    return;
  }

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Please translate this business process into a structured system design:\n\n${description}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      res.status(500).json({ error: "No response generated" });
      return;
    }

    const rawOutput = JSON.parse(content);
    const validated = TranslateWorkflowResponse.safeParse(rawOutput);
    if (!validated.success) {
      req.log.error({ issues: validated.error.issues }, "LLM response failed schema validation");
      res.status(500).json({ error: "The generated output was not in the expected format. Please try again." });
      return;
    }

    const fullReport = validated.data;

    // Store the full report server-side so premium fields are never sent to the
    // client before payment. The pending record expires after 24 hours.
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const [pending] = await db
      .insert(pendingReports)
      .values({
        workflowInput: description.trim(),
        reportJson: fullReport,
        expiresAt,
      })
      .returning({ id: pendingReports.id });

    // Return only the free-tier fields to the client.
    const redactedReport = redactPremiumFields(fullReport, false);

    res.json({ report: redactedReport, pendingId: pending.id });
  } catch (err) {
    req.log.error({ err }, "Error translating workflow");
    res.status(500).json({ error: "Failed to translate workflow. Please try again." });
  }
});

export default router;
