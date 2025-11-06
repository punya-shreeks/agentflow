// Automated error detection system
import { eventBus } from './integration-hub';
import { reportError } from './error-handler';
import { createJiraIssue } from './jira-service';
import { sendErrorAlert } from './slack-service';
import { sendEmail } from './email';

// In-memory storage for demo purposes
// In production, this would be stored in a database
const detectedErrors = new Map<string, any>();

// Error patterns to detect
const errorPatterns = [
  { pattern: /database connection failed/i, severity: 'critical', component: 'database' },
  { pattern: /api rate limit exceeded/i, severity: 'high', component: 'api' },
  { pattern: /authentication failed/i, severity: 'high', component: 'auth' },
  { pattern: /timeout/i, severity: 'medium', component: 'network' },
  { pattern: /validation error/i, severity: 'low', component: 'validation' },
];

// Initialize error detection system
export function initializeErrorDetection() {
  // Subscribe to all events to monitor for errors
  eventBus.subscribe('*', (event) => {
    if (event.type.includes('error') || (event.data && event.data.error)) {
      const errorData = event.data?.error || event.data;
      detectError(errorData, event.source);
    }
  });
  
  console.log('Error detection system initialized');
}

// Detect errors in logs or events
export function detectError(data: any, source: string) {
  try {
    const message = data.message || data.error || JSON.stringify(data);
    
    // Check against known error patterns
    const matchedPattern = errorPatterns.find(pattern => pattern.pattern.test(message));
    
    if (matchedPattern) {
      const errorId = `err-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      
      const errorDetails = {
        id: errorId,
        message,
        timestamp: Date.now(),
        source,
        severity: matchedPattern.severity,
        component: matchedPattern.component,
        stack: data.stack,
        metadata: data.metadata || {},
        status: 'detected'
      };
      
      // Store the error
      detectedErrors.set(errorId, errorDetails);
      
      // Report the error
      handleDetectedError(errorDetails);
      
      return errorId;
    }
  } catch (error) {
    console.error('Error in error detection:', error);
  }
  
  return null;
}

// Handle a detected error
async function handleDetectedError(errorDetails: any) {
  try {
    // Update error status
    errorDetails.status = 'processing';
    detectedErrors.set(errorDetails.id, errorDetails);
    
    // Create Jira issue
    const jiraIssueKey = await createJiraIssue(errorDetails);
    
    if (jiraIssueKey) {
      errorDetails.jiraIssueKey = jiraIssueKey;
      detectedErrors.set(errorDetails.id, errorDetails);
    }
    
    // Send Slack notification
    await sendErrorAlert(errorDetails, jiraIssueKey);
    
    // Determine owner and send email
    const owner = determineErrorOwner(errorDetails);
    if (owner && owner.email) {
      errorDetails.owner = owner;
      detectedErrors.set(errorDetails.id, errorDetails);
      
      await sendEmail({
        to: owner.email,
        subject: `Error Alert: ${errorDetails.component} - ${errorDetails.message}`,
        body: `
Dear ${owner.name},

An error has been detected in the ${errorDetails.component} component:

Error Message: ${errorDetails.message}
Severity: ${errorDetails.severity}
Timestamp: ${new Date(errorDetails.timestamp).toLocaleString()}
${jiraIssueKey ? `Jira Issue: ${jiraIssueKey}` : ''}

Our AI system is currently working on resolving this issue automatically.
You will be notified once the issue is resolved.

Thank you,
AgentFlow Error Management System
        `
      });
    }
    
    // Publish error detected event
    eventBus.publish({
      type: 'error_detected',
      source: 'error-detection',
      data: {
        errorDetails,
        jiraIssueKey
      },
      timestamp: Date.now()
    });
    
  } catch (error) {
    console.error('Failed to handle detected error:', error);
    reportError({
      message: `Failed to handle detected error: ${error instanceof Error ? error.message : String(error)}`,
      stack: error instanceof Error ? error.stack : undefined,
      component: 'error-detection',
      severity: 'error',
      metadata: { errorDetails }
    });
  }
}

// Determine the owner of an error based on component
function determineErrorOwner(errorDetails: any) {
  // In a real system, this would query a database or service
  // to determine the appropriate owner based on the error details
  
  const componentOwners: Record<string, { name: string, email: string }> = {
    'database': { name: 'Database Team', email: 'db-team@example.com' },
    'api': { name: 'API Team', email: 'api-team@example.com' },
    'auth': { name: 'Security Team', email: 'security@example.com' },
    'network': { name: 'Network Team', email: 'network@example.com' },
    'validation': { name: 'Frontend Team', email: 'frontend@example.com' },
  };
  
  return componentOwners[errorDetails.component] || { name: 'System Admin', email: 'admin@example.com' };
}

// Get all detected errors
export function getDetectedErrors() {
  return Array.from(detectedErrors.values());
}

// Get a specific error by ID
export function getErrorById(errorId: string) {
  return detectedErrors.get(errorId) || null;
}

// Update error status
export function updateErrorStatus(errorId: string, status: string, resolution?: string) {
  const error = detectedErrors.get(errorId);
  if (error) {
    error.status = status;
    if (resolution) {
      error.resolution = resolution;
    }
    detectedErrors.set(errorId, error);
    return true;
  }
  return false;
}