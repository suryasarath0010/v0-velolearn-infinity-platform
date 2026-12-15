export type DashboardRecommendationAction = "sources" | "library" | "chat" | "account";

export interface DashboardRecommendationInput {
  roles: readonly string[];
  subjects: readonly string[];
  learningGoals: readonly string[];
  savedSourceCount: number;
  prototypeChatCount: number;
}

export interface DashboardRecommendation {
  id: string;
  title: string;
  description: string;
  reason: string;
  action: DashboardRecommendationAction;
  actionLabel: string;
}

function safeCount(value: number): number {
  return Number.isSafeInteger(value) && value > 0 ? Math.min(value, 50) : 0;
}

/**
 * Builds transparent, deterministic next steps from explicit profile choices
 * and browser-local activity counts. No document text, chat content, or
 * inferred mastery is read or transmitted.
 */
export function buildDashboardRecommendations(
  input: DashboardRecommendationInput,
): DashboardRecommendation[] {
  const recommendations: DashboardRecommendation[] = [];
  const subject = input.subjects.find((value) => value.trim().length > 0)?.trim();
  const savedSourceCount = safeCount(input.savedSourceCount);
  const prototypeChatCount = safeCount(input.prototypeChatCount);

  if (savedSourceCount > 0) {
    recommendations.push({
      id: "revisit-library",
      title: "Revisit a saved source",
      description: "Open your Learning Library and choose a PDF preview you saved earlier.",
      reason: `You have ${savedSourceCount} saved source preview${savedSourceCount === 1 ? "" : "s"} in this browser.`,
      action: "library",
      actionLabel: "Open Learning Library",
    });
  }

  if (subject) {
    const isTeacher = input.roles.includes("teacher");
    const goal = input.learningGoals[0];
    const context = goal === "Prepare for an exam"
      ? "for your exam preparation"
      : goal === "Learn a professional skill"
        ? "for your skill development"
        : "to explore the subject";
    recommendations.push({
      id: "learn-selected-subject",
      title: isTeacher ? `Explore teaching material for ${subject}` : `Learn something in ${subject}`,
      description: `Bring a text-based PDF about ${subject} into VeloLearn ${context}.`,
      reason: `You selected ${subject} as one of your learning subjects.`,
      action: "sources",
      actionLabel: "Choose a PDF",
    });
  } else if (input.learningGoals.length > 0) {
    recommendations.push({
      id: "add-learning-subject",
      title: "Choose a topic to explore",
      description: "Add a subject or topic to your learning profile, then bring in a related PDF.",
      reason: `Your selected goal is “${input.learningGoals[0]}”, but you have not added a subject yet.`,
      action: "account",
      actionLabel: "Update profile",
    });
  } else if (input.roles.length === 0) {
    recommendations.push({
      id: "complete-learning-profile",
      title: "Personalise your learning space",
      description: "Choose your learner role, subjects and goals so VeloLearn can suggest relevant starting points.",
      reason: "Your learning profile does not yet include a role, subject or goal.",
      action: "account",
      actionLabel: "Complete profile",
    });
  }

  if (prototypeChatCount > 0 && recommendations.length < 3) {
    recommendations.push({
      id: "return-to-chat",
      title: "Return to your learning conversations",
      description: "Open the chat workspace to review conversations saved in this browser. Replies are still prototypes.",
      reason: `You have ${prototypeChatCount} prototype chat conversation${prototypeChatCount === 1 ? "" : "s"} stored in this browser.`,
      action: "chat",
      actionLabel: "Open chat workspace",
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      id: "first-source",
      title: "Start with something you want to understand",
      description: "Choose a text-based PDF and explore its extracted text in VeloLearn.",
      reason: "There is no saved source or learning subject to base a more specific suggestion on yet.",
      action: "sources",
      actionLabel: "Bring in a PDF",
    });
  }

  return recommendations.slice(0, 3);
}
