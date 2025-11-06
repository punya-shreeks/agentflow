// Conversation summarization utility functions

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: Date;
}

/**
 * Summarizes a conversation based on the provided messages
 * @param messages Array of conversation messages
 * @returns A summary of the conversation
 */
export function summarizeConversation(messages: Message[]): string {
  if (!messages || messages.length === 0) {
    return "No conversation to summarize.";
  }

  // Extract key topics from the conversation
  const topics = extractTopics(messages);
  
  // Identify main discussion points
  const discussionPoints = identifyDiscussionPoints(messages);
  
  // Extract action items
  const actionItems = extractActionItems(messages);

  // Format the summary
  return formatSummary(topics, discussionPoints, actionItems);
}

/**
 * Extracts main topics from conversation
 */
function extractTopics(messages: Message[]): string[] {
  // In a real implementation, this would use NLP to identify topics
  // For now, we'll use a simple keyword extraction approach
  const allText = messages.map(m => m.content).join(" ");
  const words = allText.toLowerCase().split(/\s+/);
  const stopWords = ["the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "with", "by", "about", "as"];
  
  // Count word frequencies excluding stop words
  const wordFrequency: Record<string, number> = {};
  words.forEach(word => {
    if (word.length > 3 && !stopWords.includes(word)) {
      wordFrequency[word] = (wordFrequency[word] || 0) + 1;
    }
  });
  
  // Sort by frequency and take top 5
  return Object.entries(wordFrequency)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(entry => entry[0]);
}

/**
 * Identifies main discussion points from the conversation
 */
function identifyDiscussionPoints(messages: Message[]): string[] {
  // In a real implementation, this would use more sophisticated NLP
  // For now, we'll extract sentences that seem important based on length and keywords
  const importantSentences: string[] = [];
  const keyIndicators = ["important", "key", "main", "critical", "essential", "significant", "crucial"];
  
  messages.forEach(message => {
    const sentences = message.content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    sentences.forEach(sentence => {
      const normalized = sentence.trim().toLowerCase();
      
      // Check if sentence contains key indicators or is of substantial length
      if (keyIndicators.some(indicator => normalized.includes(indicator)) || 
          sentence.length > 100) {
        importantSentences.push(sentence.trim());
      }
    });
  });
  
  // Return up to 3 important sentences
  return importantSentences.slice(0, 3);
}

/**
 * Extracts potential action items from the conversation
 */
function extractActionItems(messages: Message[]): string[] {
  const actionItems: string[] = [];
  const actionIndicators = [
    "need to", "should", "must", "will", "going to", 
    "task", "action", "todo", "to-do", "follow up"
  ];
  
  messages.forEach(message => {
    const sentences = message.content.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    sentences.forEach(sentence => {
      const normalized = sentence.trim().toLowerCase();
      
      // Check if sentence contains action indicators
      if (actionIndicators.some(indicator => normalized.includes(indicator))) {
        actionItems.push(sentence.trim());
      }
    });
  });
  
  // Return up to 3 action items
  return actionItems.slice(0, 3);
}

/**
 * Formats the summary components into a readable summary
 */
function formatSummary(topics: string[], discussionPoints: string[], actionItems: string[]): string {
  let summary = "## Conversation Summary\n\n";
  
  // Add topics section
  summary += "### Main Topics\n";
  if (topics.length > 0) {
    topics.forEach(topic => {
      summary += `- ${topic.charAt(0).toUpperCase() + topic.slice(1)}\n`;
    });
  } else {
    summary += "- No clear topics identified\n";
  }
  
  // Add discussion points
  summary += "\n### Key Discussion Points\n";
  if (discussionPoints.length > 0) {
    discussionPoints.forEach(point => {
      summary += `- ${point}\n`;
    });
  } else {
    summary += "- No significant discussion points identified\n";
  }
  
  // Add action items
  summary += "\n### Action Items\n";
  if (actionItems.length > 0) {
    actionItems.forEach(item => {
      summary += `- ${item}\n`;
    });
  } else {
    summary += "- No action items identified\n";
  }
  
  return summary;
}

/**
 * Creates a short title for the conversation based on content
 */
export function generateConversationTitle(messages: Message[]): string {
  if (!messages || messages.length === 0) {
    return "New Conversation";
  }
  
  // Get the first user message as a starting point
  const firstUserMessage = messages.find(m => m.role === "user");
  if (!firstUserMessage) {
    return "New Conversation";
  }
  
  // Extract first sentence or first 50 characters
  const firstSentence = firstUserMessage.content.split(/[.!?]+/)[0].trim();
  
  if (firstSentence.length <= 50) {
    return firstSentence;
  } else {
    return firstSentence.substring(0, 47) + "...";
  }
}