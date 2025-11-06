// Demo workflow to test the error handling integration
import { eventBus } from './integration-hub';
import { reportError } from './error-handler';
import { initializeIntegrations } from './integration-hub';
import { getDetectedErrors } from './error-detection';
import { triggerResolution } from './ai-resolution';
import { getOutbox } from './email';

// Initialize all integrations
export function initializeDemo() {
  console.log('Initializing demo workflow...');
  initializeIntegrations();
}

// Simulate an error
export function simulateError(component: string, message: string) {
  console.log(`Simulating error in ${component}: ${message}`);
  
  reportError({
    message,
    component,
    severity: 'high',
    metadata: {
      userEmail: 'user@example.com',
      userId: 'user-123'
    }
  });
}

// Get current status
export function getDemoStatus() {
  const errors = getDetectedErrors();
  const emails = getOutbox();
  
  return {
    errors,
    emails,
    timestamp: new Date().toISOString()
  };
}

// Run the demo workflow
export async function runDemoWorkflow() {
  // Initialize the demo
  initializeDemo();
  
  // Wait for systems to initialize
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simulate database error
  simulateError('database', 'database connection failed');
  
  // Wait for error to be processed
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  // Simulate API error
  simulateError('api', 'api rate limit exceeded');
  
  // Wait for error to be processed
  await new Promise(resolve => setTimeout(resolve, 5000));
  
  // Get status
  const status = getDemoStatus();
  console.log('Demo workflow completed');
  console.log('Errors detected:', status.errors.length);
  console.log('Emails sent:', status.emails.length);
  
  return status;
}