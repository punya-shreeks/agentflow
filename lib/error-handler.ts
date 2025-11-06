import { sendEmail } from './email';
import { autoFixError } from './autofix';
import { addAuditEvent } from './audit-log';

export interface ErrorReport {
  id: string;
  message: string;
  stack?: string;
  userId: string; // User who found the error
  timestamp: Date;
  component?: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  status: 'new' | 'processing' | 'fixed' | 'failed';
  metadata?: Record<string, any>;
}

interface ErrorOwner {
  id: string;
  email: string;
  name: string;
}

// Map of error types to their owners
const errorOwners: Record<string, ErrorOwner> = {
  'api': { 
    id: 'api-team-lead', 
    email: 'api-team@example.com', 
    name: 'API Team' 
  },
  'ui': { 
    id: 'frontend-team-lead', 
    email: 'frontend-team@example.com', 
    name: 'Frontend Team' 
  },
  'database': { 
    id: 'db-team-lead', 
    email: 'db-team@example.com', 
    name: 'Database Team' 
  },
  'auth': { 
    id: 'security-team-lead', 
    email: 'security-team@example.com', 
    name: 'Security Team' 
  },
  'default': { 
    id: 'support-team-lead', 
    email: 'support@example.com', 
    name: 'Support Team' 
  }
};

// Determine the owner of an error based on its properties
function determineErrorOwner(error: ErrorReport): ErrorOwner {
  // Logic to determine the owner based on error properties
  if (error.component?.includes('api') || error.message.includes('API')) {
    return errorOwners.api;
  } else if (error.component?.includes('ui') || error.message.includes('UI')) {
    return errorOwners.ui;
  } else if (error.component?.includes('database') || error.message.includes('database')) {
    return errorOwners.database;
  } else if (error.component?.includes('auth') || error.message.includes('auth')) {
    return errorOwners.auth;
  }
  
  return errorOwners.default;
}

// Process a new error report
export async function processErrorReport(error: ErrorReport, userEmail: string): Promise<void> {
  try {
    // Log the error
    console.log(`Processing error: ${error.id}`, error);
    
    // Add to audit log
    addAuditEvent({
      type: 'error_reported',
      actor: { id: error.userId },
      metadata: {
        errorId: error.id,
        message: error.message,
        severity: error.severity
      }
    });
    
    // Determine the owner
    const owner = determineErrorOwner(error);
    
    // Update error status
    error.status = 'processing';
    
    // Send notification to the owner
    await sendEmail({
      to: owner.email,
      subject: `[ERROR] ${error.severity.toUpperCase()}: ${error.message}`,
      body: `
        <h1>Error Report</h1>
        <p><strong>Error ID:</strong> ${error.id}</p>
        <p><strong>Message:</strong> ${error.message}</p>
        <p><strong>Reported by:</strong> ${userEmail}</p>
        <p><strong>Time:</strong> ${error.timestamp.toISOString()}</p>
        <p><strong>Severity:</strong> ${error.severity}</p>
        ${error.stack ? `<p><strong>Stack Trace:</strong><pre>${error.stack}</pre></p>` : ''}
        <p>Our system will attempt to automatically fix this issue.</p>
      `
    });
    
    // Attempt to automatically fix the error
    const fixResult = await autoFixError(error);
    
    // Update error status based on fix result
    error.status = fixResult.success ? 'fixed' : 'failed';
    
    // Add to audit log
    addAuditEvent({
      type: fixResult.success ? 'error_fixed' : 'error_fix_failed',
      actor: { id: 'system' },
      metadata: {
        errorId: error.id,
        fixResult: fixResult.details
      }
    });
    
    // Send notification to the owner about the fix result
    await sendEmail({
      to: owner.email,
      subject: `[UPDATE] ${fixResult.success ? 'Fixed' : 'Failed to fix'}: ${error.message}`,
      body: `
        <h1>Error Fix ${fixResult.success ? 'Successful' : 'Failed'}</h1>
        <p><strong>Error ID:</strong> ${error.id}</p>
        <p><strong>Message:</strong> ${error.message}</p>
        <p><strong>Fix Details:</strong> ${fixResult.details}</p>
        <p><strong>Time:</strong> ${new Date().toISOString()}</p>
        ${!fixResult.success ? '<p><strong>Manual intervention required.</strong></p>' : ''}
      `
    });
    
    // Send notification to the user who reported the error
    await sendEmail({
      to: userEmail,
      subject: `[RESOLVED] Error you reported has been ${fixResult.success ? 'fixed' : 'processed'}`,
      body: `
        <h1>Error Report Update</h1>
        <p>Thank you for reporting the following error:</p>
        <p><strong>Error ID:</strong> ${error.id}</p>
        <p><strong>Message:</strong> ${error.message}</p>
        <p>The error has been ${fixResult.success ? 'automatically fixed' : 'processed and assigned to our team'}.</p>
        <p><strong>Status:</strong> ${fixResult.success ? 'Fixed' : 'In progress'}</p>
        <p>Thank you for helping us improve our system.</p>
      `
    });
    
  } catch (err) {
    console.error('Error processing error report:', err);
    // Fallback notification in case of failure in the error handling itself
    try {
      await sendEmail({
        to: errorOwners.default.email,
        subject: `[CRITICAL] Error in error handling system`,
        body: `
          <h1>Critical System Error</h1>
          <p>The error handling system encountered an error while processing:</p>
          <p><strong>Error ID:</strong> ${error.id}</p>
          <p><strong>Original Error:</strong> ${error.message}</p>
          <p><strong>Error Handler Error:</strong> ${err instanceof Error ? err.message : String(err)}</p>
          <p><strong>Immediate attention required.</strong></p>
        `
      });
    } catch {
      // Last resort logging if even the fallback email fails
      console.error('CRITICAL: Error handling system failure', {
        originalError: error,
        handlerError: err
      });
    }
  }
}

// API to report a new error
export async function reportError(
  message: string,
  userId: string,
  userEmail: string,
  options?: {
    stack?: string;
    component?: string;
    severity?: 'low' | 'medium' | 'high' | 'critical';
    metadata?: Record<string, any>;
  }
): Promise<string> {
  const errorId = `err_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
  
  const errorReport: ErrorReport = {
    id: errorId,
    message,
    userId,
    timestamp: new Date(),
    severity: options?.severity || 'medium',
    status: 'new',
    stack: options?.stack,
    component: options?.component,
    metadata: options?.metadata
  };
  
  // Process the error asynchronously
  processErrorReport(errorReport, userEmail).catch(err => {
    console.error('Failed to process error report:', err);
  });
  
  return errorId;
}