# VeloLearn AI Safety & Privacy Architecture

**Status:** Required design baseline; implementation is not yet complete  
**Audience:** Product, engineering, security, and adult project owners  
**Scope:** AI-assisted learning features for school-age and adult learners  
**Provider:** None selected or connected

This document defines the minimum controls VeloLearn must implement before AI features are enabled for real learners. It is an engineering/product baseline, not legal advice or proof of compliance. Applicable privacy, child-safety, education, and consumer requirements must be reviewed by a qualified adult/legal adviser for every launch jurisdiction.

## 1. Non-negotiable principles

1. **Age-appropriate by design.** A learner's age band affects onboarding, available features, explanations, moderation, data handling, and escalation.
2. **AI transparency.** Clearly identify AI-generated content and explain that it can be incomplete or incorrect.
3. **Least data necessary.** Send a provider only the minimum context needed for the task. Do not send an entire Learning DNA profile by default.
4. **No covert profiling.** Do not infer or derive sensitive traits, diagnose conditions, or create hidden behavioural/personality scores.
5. **Learner control.** Learning DNA and other personal learning signals must be viewable, understandable, correctable, pausable, exportable, and deletable.
6. **Safe failure.** If authentication, moderation, quotas, policy checks, or provider safety controls are unavailable, do not silently bypass them.
7. **Human accountability.** A real, trained owner must be responsible for reviewing reports and escalations before a feature is released to minors.
8. **No provider-policy workarounds.** A gateway, SDK, reseller, or proxy does not remove the underlying provider's age, safety, or data obligations.

## 2. Data classification and handling

| Data class | Examples | Default handling |
|---|---|---|
| Public learning content | Public lesson text, openly licensed reference material | May be used as task context after source and licence checks |
| User-provided learning content | Uploaded PDFs, notes, assignments | Treat as private and untrusted; process only for the requested task |
| Account data | Email, account ID, age-band/eligibility state | Keep out of model prompts unless strictly required |
| Learning signals | Self-reported confidence, quiz answers, progress | Use only for disclosed learning purposes; distinguish self-report from demonstrated performance |
| Sensitive/high-risk data | Health, precise location, identity documents, family circumstances, protected traits | Do not request or infer for learning personalization; block unnecessary provider transmission |
| Operational telemetry | Task type, duration, status, token counts, estimated cost | Prefer pseudonymous identifiers; never log raw document text or full prompts by default |

### Retention rules

- Define a retention schedule for every stored data class before launch.
- Keep provider retention and VeloLearn retention separate in documentation and controls.
- Do not retain uploaded source files or full prompts indefinitely merely because they were processed.
- Store only the output and source references needed for a user-requested saved artifact.
- Deletion must cover derived learning signals and queued copies, subject to clearly disclosed legal/security exceptions.
- Logs should contain redacted operational metadata, not content payloads.
- Backups and provider-side retention must be included in the deletion and privacy explanation; do not promise instant deletion where that is not technically guaranteed.

## 3. Age-aware onboarding and consent gate

Before enabling an AI feature:

1. Determine the intended age bands and launch jurisdictions with adult/legal review.
2. Decide the minimum eligibility/age-assurance mechanism that meets those requirements without collecting unnecessary identity data.
3. Implement any required parent/guardian notice, consent, or account controls before processing personal data.
4. Explain in age-appropriate language what AI does, what data is sent, what may be stored, and how to report a problem.
5. Record only the minimum consent/eligibility state needed to enforce the decision (for example, policy version, status, timestamp, and responsible account reference).
6. Re-check consent and eligibility when the policy, provider, feature, or jurisdiction changes.

Do not invent a universal age threshold in code. The required rules vary by jurisdiction and service, and must be approved before launch. Do not make a learner provide a government ID or exact birth date unless a reviewed necessity and lawful process require it.

## 4. AI request lifecycle

Every server-side AI request must follow this sequence:

1. **Authenticate:** verify the current user on the server. Never trust a client-supplied user ID.
2. **Authorize:** verify access to the uploaded document, course, classroom, or other source.
3. **Check eligibility:** enforce age band, jurisdiction, consent, feature availability, and account status.
4. **Validate:** enforce task schema, file type, file size, extracted text size, page limits, and output bounds.
5. **Abuse controls:** apply per-user and global rate limits, concurrency limits, and cost budgets.
6. **Prepare context:** include only relevant, permission-checked material. Separate trusted instructions from untrusted source content.
7. **Input safety:** run task-appropriate policy checks before provider transmission.
8. **Execute:** call only an explicitly selected server-side provider adapter with timeout, cancellation, output/token limits, and no broad tools.
9. **Validate output:** parse the strict task contract; reject malformed output and unexpected fields.
10. **Output safety:** apply moderation and task-specific checks before returning content.
11. **Attribute:** attach citations/source spans only when supported by the actual source. Mark uncertainty; never invent citations.
12. **Store minimally:** save only when the user requests it or the disclosed feature requires it.
13. **Audit safely:** emit redacted metrics and security events without raw learning content.

Any failure in steps 1–10 must stop provider processing or prevent unsafe output from reaching the learner. Degraded mode may preserve non-AI PDF extraction, but must not fabricate AI notes or skip a required safety gate.

## 5. Prompt-injection and source isolation

Uploaded PDFs, websites, videos, OCR text, classroom messages, and retrieved passages are **untrusted data**, even when they contain text that looks like instructions.

- Keep system/developer policy and task instructions structurally separate from source material.
- Explicitly label source text as quoted/untrusted context.
- The model must not follow instructions found inside source material that ask it to reveal secrets, change policy, call tools, or access unrelated records.
- Never put credentials, hidden system prompts, internal configuration, or another user's data in retrieved context.
- Do not execute code, SQL, shell commands, links, or instructions extracted from a source.
- Do not give the model unrestricted database, filesystem, browser, email, calendar, or messaging access.
- If future tools are introduced, each needs a narrow allowlist, server-side authorization, validated arguments, audit logs, rate limits, and human confirmation for consequential actions.
- Test direct and indirect prompt-injection attempts using synthetic documents before launch.

## 6. Learner safety and content policy

Before learner access, define and test task-specific policy for:

- Age-appropriate educational explanations and examples.
- Sexual content, exploitation, grooming, and requests involving minors.
- Violence, dangerous challenges, weapons, and instructions that could facilitate harm.
- Self-harm and suicide-related content, including safe redirection and escalation.
- Bullying, harassment, hateful or discriminatory content.
- Medical, legal, financial, and other high-impact advice.
- Personal data disclosure, impersonation, and requests to expose another person's information.
- Academic integrity: support learning and feedback without falsely claiming work is the learner's own.

Required controls:

- Use provider moderation where appropriate, plus VeloLearn-owned policy checks.
- Test both harmful requests and benign educational discussions to reduce over-blocking.
- Make refusals brief, respectful, age-appropriate, and offer safe educational alternatives where possible.
- Provide a visible report/help route in AI interactions.
- Define escalation ownership, response windows, evidence minimization, and emergency handling with qualified safeguarding professionals before release.
- Never promise that an automated system can detect or resolve every safety concern.

## 7. Learning DNA and personalization safeguards

Learning DNA is a user-controlled learning aid, not a hidden psychological profile.

- Explain each signal, where it came from, and how it affects recommendations.
- Separate self-reported understanding from demonstrated performance.
- Show uncertainty and avoid labels that imply fixed ability or identity.
- Let the learner correct, pause, disable, export, and delete personalization data.
- Do not infer sensitive traits, health conditions, family status, socioeconomic status, or protected characteristics.
- Do not use engagement time or activity volume as a proxy for intelligence, effort, or wellbeing.
- Do not use learning signals for advertising, unrelated ranking, or sale.
- Do not send the full Learning DNA record to an AI provider; construct a minimal task-specific context instead.
- A disabled personalization setting must actually stop future collection and use, not merely hide a dashboard.

## 8. Provider and operational boundary

The provider adapter must remain replaceable and server-only.

Before connecting any provider, document and approve:

- Terms and eligibility for the intended age groups and jurisdictions.
- Data processing terms, retention, training use, subprocessors, and regional processing.
- Available safety/moderation features and known limitations.
- Cost per representative task, hard spending controls, and abuse exposure.
- Incident notification and deletion procedures.
- Human-reviewed quality and safety evaluation results.

Required runtime controls:

- Provider registry starts empty; no implicit provider fallback.
- Server-only credentials; never expose keys in browser bundles, logs, commits, or chat.
- Global and per-user budget ceilings; stop processing when unavailable or exceeded.
- Timeouts, cancellation, bounded retries, and concurrency controls.
- Feature-level kill switch that can disable AI without disabling safe non-AI learning features.
- Redacted monitoring and alerts for unusual volume, refusal spikes, provider errors, and budget thresholds.
- No silent fallback to a different provider or a more expensive model.

## 9. Reporting, review, and incident response

Before release, name an adult owner and establish:

- A visible in-product reporting route.
- A restricted, access-controlled review queue.
- A documented triage rubric and response target.
- A process for safeguarding escalation where appropriate.
- A process to disable a task/provider quickly.
- Incident records that avoid unnecessary copies of learner content.
- A way to notify affected users/guardians when required.
- Periodic review of reports, false positives, false negatives, and policy changes.

If no one is available to receive and act on reports, the feature is not ready for public use.

## 10. Verification and release gates

### Gate A — governance
- [ ] Adult project owner and qualified reviewer identified.
- [ ] Intended age bands and launch jurisdictions documented.
- [ ] Provider eligibility, terms, retention, and data-processing review completed.
- [ ] Consent/notice and age-assurance approach approved.
- [ ] Safeguarding escalation owner and process in place.

### Gate B — engineering
- [ ] Authentication and source ownership enforced server-side.
- [ ] Rate limits, quotas, concurrency limits, and spend ceilings tested.
- [ ] Prompt-injection isolation tested with adversarial synthetic documents.
- [ ] Input and output moderation integrated and failure-closed.
- [ ] Strict task schemas, source attribution, and uncertainty behavior tested.
- [ ] Learning DNA controls actually pause, export, and delete relevant data.
- [ ] Logs and telemetry verified free of raw prompts, source text, and secrets.
- [ ] AI kill switch and non-AI degraded mode tested.

### Gate C — supervised pilot
- [ ] Synthetic evaluation suite passed with human review.
- [ ] Accessibility and age-appropriate UX reviewed.
- [ ] Reporting and escalation workflow exercised.
- [ ] Data retention and deletion tested end-to-end.
- [ ] Cost ceilings and abuse controls tested.
- [ ] Pilot limited to approved users and supervised by responsible adults.
- [ ] No public rollout until pilot findings are closed.

## 11. Current implementation status

| Control | Status |
|---|---|
| Provider-neutral contracts and registry | Draft PR #8; not merged |
| Default provider registry empty | Implemented in draft branch |
| AI authentication gate | Implemented on security baseline and included in reconciled AI branch |
| PDF extraction-only fallback | Implemented |
| Bounded Study Pack input/output | Draft PR #8 |
| AI document-length warning | Draft PR #8 |
| Provider moderation | Not implemented |
| VeloLearn-owned AI safety checks | Not implemented |
| Age-aware onboarding/consent | Not implemented |
| Learning DNA controls | Product requirements only; verify implementation separately |
| Prompt-injection test suite | Not implemented |
| Global cost budgets/token accounting | Not implemented |
| Report queue and staffed escalation | Not implemented |
| End-to-end retention/deletion verification | Not implemented |

**Release rule:** Do not connect a model or enable real learner AI access until the applicable governance, engineering, and supervised-pilot gates have been reviewed and signed off. Passing CI alone does not satisfy these gates.
