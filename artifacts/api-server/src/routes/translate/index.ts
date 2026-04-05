import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { TranslateWorkflowBody, TranslateWorkflowResponse } from "@workspace/api-zod";

const router = Router();

const SYSTEM_PROMPT = `You are an expert business process analyst and systems architect. 
A user will describe a messy business process and you must translate it into a structured, analyst-quality system design output.

Return a JSON object with exactly this structure:
{
  "workflowSummary": "A short plain-English summary of the process and its main issue.",
  "workflowStages": [
    {
      "name": "Stage name",
      "goal": "What this stage achieves",
      "entryTrigger": "What kicks off this stage",
      "exitCondition": "What signals this stage is complete"
    }
  ],
  "processFlow": [
    {
      "stepNumber": 1,
      "action": "What happens",
      "owner": "Who does it (role/person)",
      "tool": "Tool or system used",
      "output": "What is produced"
    }
  ],
  "gapsAndFrictionPoints": [
    {
      "gap": "The specific gap or problem",
      "whyItMatters": "Business impact if not addressed",
      "riskLevel": "Low|Medium|High"
    }
  ],
  "recommendedSystemStructure": {
    "systemType": "Type of system recommended (e.g. CRM, Project Management, etc.)",
    "coreRecords": ["Record types that need to be tracked"],
    "requiredFields": ["Key fields each record needs"],
    "suggestedStatuses": ["Status values for the workflow stages"]
  },
  "measurementSuggestions": [
    {
      "metric": "Metric name",
      "whyItMatters": "Why tracking this improves the process"
    }
  ],
  "firstThreeImprovements": [
    {
      "recommendation": "Specific actionable recommendation",
      "whyFirst": "Why this should be prioritized first",
      "expectedImpact": "Expected outcome if implemented"
    }
  ]
}

Rules:
- workflowStages should have 3-6 stages
- processFlow should have 5-10 steps
- gapsAndFrictionPoints should identify 3-5 gaps
- measurementSuggestions should list 4-6 metrics
- firstThreeImprovements must have exactly 3 improvements
- Be specific and actionable, not generic
- Write like a senior business analyst, not a chatbot
- Return ONLY valid JSON, no markdown, no code blocks`;

router.post("/", async (req, res) => {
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
    const parseResult = TranslateWorkflowResponse.safeParse(rawOutput);
    if (!parseResult.success) {
      req.log.error({ issues: parseResult.error.issues }, "LLM response failed schema validation");
      res.status(500).json({ error: "The generated output was not in the expected format. Please try again." });
      return;
    }
    res.json(parseResult.data);
  } catch (err) {
    req.log.error({ err }, "Error translating workflow");
    res.status(500).json({ error: "Failed to translate workflow. Please try again." });
  }
});

export default router;
