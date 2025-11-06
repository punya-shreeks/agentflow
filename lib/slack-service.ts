// Slack service for notifications and alerts
import { eventBus } from './integration-hub';
import { reportError } from './error-handler';

interface SlackMessage {
  channel: string;
  text: string;
  blocks?: any[];
}

export async function sendSlackNotification(message: SlackMessage): Promise<boolean> {
  try {
    // In a real implementation, this would make an API call to Slack
    // using the ComposioClient or a direct API call
    
    // Publish event to the event bus
    eventBus.publish({
      type: 'slack_message_sent',
      source: 'slack-service',
      target: message.channel,
      data: {
        message
      },
      timestamp: Date.now()
    });
    
    console.log(`Sent Slack message to ${message.channel}`);
    return true;
  } catch (error) {
    console.error('Failed to send Slack notification:', error);
    reportError({
      message: `Failed to send Slack notification: ${error instanceof Error ? error.message : String(error)}`,
      stack: error instanceof Error ? error.stack : undefined,
      component: 'slack-service',
      severity: 'error',
      metadata: { message }
    });
    return false;
  }
}

export async function sendErrorAlert(errorDetails: any, jiraIssueKey?: string): Promise<boolean> {
  try {
    const blocks = [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `🚨 Error Detected: ${errorDetails.component || 'Unknown Component'}`,
          emoji: true
        }
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Message:* ${errorDetails.message}\n*Severity:* ${errorDetails.severity || 'unknown'}\n*Component:* ${errorDetails.component || 'unknown'}`
        }
      }
    ];
    
    if (jiraIssueKey) {
      blocks.push({
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Jira Issue:* <https://your-jira-instance.atlassian.net/browse/${jiraIssueKey}|${jiraIssueKey}>`
        }
      });
    }
    
    blocks.push({
      type: "section",
      text: {
        type: "mrkdwn",
        text: "_AI agent is working on resolving this issue automatically._"
      }
    });
    
    return await sendSlackNotification({
      channel: "error-alerts",
      text: `Error detected in ${errorDetails.component}: ${errorDetails.message}`,
      blocks
    });
  } catch (error) {
    console.error('Failed to send error alert to Slack:', error);
    return false;
  }
}

export async function sendResolutionNotification(errorDetails: any, resolution: string, jiraIssueKey?: string): Promise<boolean> {
  try {
    const blocks = [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `✅ Error Resolved: ${errorDetails.component || 'Unknown Component'}`,
          emoji: true
        }
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Original Error:* ${errorDetails.message}\n*Resolution:* ${resolution}`
        }
      }
    ];
    
    if (jiraIssueKey) {
      blocks.push({
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Jira Issue:* <https://your-jira-instance.atlassian.net/browse/${jiraIssueKey}|${jiraIssueKey}> (Resolved)`
        }
      });
    }
    
    return await sendSlackNotification({
      channel: "error-alerts",
      text: `Error resolved in ${errorDetails.component}: ${errorDetails.message}`,
      blocks
    });
  } catch (error) {
    console.error('Failed to send resolution notification to Slack:', error);
    return false;
  }
}