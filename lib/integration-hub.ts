// Integration hub to connect all components and services
import { runAutomations } from "./automation";
import { addAuditEvent } from "./audit-log";
import { autoFixError } from "./autofix";
import { sendEmail } from "./email";
import { reportError } from "./error-handler";

export interface IntegrationEvent {
  type: string;
  source: string;
  target?: string;
  data?: any;
  timestamp: number;
}

// Central event bus for application-wide communication
class EventBus {
  private listeners: Map<string, Function[]> = new Map();
  
  subscribe(eventType: string, callback: Function) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }
    this.listeners.get(eventType)?.push(callback);
    
    // Return unsubscribe function
    return () => {
      const callbacks = this.listeners.get(eventType);
      if (callbacks) {
        const index = callbacks.indexOf(callback);
        if (index !== -1) {
          callbacks.splice(index, 1);
        }
      }
    };
  }
  
  publish(event: IntegrationEvent) {
    // Log all events to audit log
    addAuditEvent({
      type: event.type as any, // Type assertion to handle custom event types
      actor: { id: event.source },
      target: event.target ? { id: event.target, type: 'event' } : undefined,
      metadata: event.data
    });
    
    // Notify all subscribers
    const callbacks = this.listeners.get(event.type) || [];
    callbacks.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error(`Error in event handler for ${event.type}:`, error);
        reportError({
          message: `Event handler error: ${error instanceof Error ? error.message : String(error)}`,
          stack: error instanceof Error ? error.stack : undefined,
          component: 'EventBus',
          severity: 'error',
          metadata: { eventType: event.type }
        });
      }
    });
    
    // Also notify "all" event subscribers
    const allCallbacks = this.listeners.get('*') || [];
    allCallbacks.forEach(callback => {
      try {
        callback(event);
      } catch (error) {
        console.error(`Error in global event handler:`, error);
      }
    });
  }
}

// Singleton instance
export const eventBus = new EventBus();

// Initialize system integrations
export function initializeIntegrations() {
  // Connect error handler to event bus
  eventBus.subscribe('error_reported', (event: IntegrationEvent) => {
    if (event.data && event.data.errorDetails) {
      autoFixError(event.data.errorDetails)
        .then(result => {
          if (result.success) {
            eventBus.publish({
              type: 'error_fixed',
              source: 'autofix',
              target: event.source,
              data: { 
                errorId: event.data.errorDetails.id,
                solution: result.appliedFix
              },
              timestamp: Date.now()
            });
            
            // Send notification email
            if (event.data.errorDetails.userEmail) {
              sendEmail({
                to: event.data.errorDetails.userEmail,
                subject: 'Your reported error has been fixed',
                body: `The error you reported has been automatically fixed.\n\nSolution: ${result.appliedFix}`
              });
            }
          }
        });
    }
  });
  
  // Connect workflow events to automation engine
  eventBus.subscribe('workflow_saved', () => {
    runAutomations();
  });
  
  // Connect chat events to notification system
  eventBus.subscribe('chat_message_sent', (event: IntegrationEvent) => {
    if (event.data && event.data.mentions && event.data.mentions.length > 0) {
      // Handle user mentions in chat
      event.data.mentions.forEach((userId: string) => {
        eventBus.publish({
          type: 'notification_created',
          source: 'chat',
          target: userId,
          data: {
            message: `You were mentioned in a chat by ${event.data.sender}`,
            chatId: event.data.chatId
          },
          timestamp: Date.now()
        });
      });
    }
  });
  
  // Connect integration events
  eventBus.subscribe('integration_connected', (event: IntegrationEvent) => {
    console.log(`Integration connected: ${event.data?.name || event.target}`);
  });
  
  return eventBus;
}

// Helper function to trigger events from anywhere in the application
export function triggerEvent(type: string, source: string, data?: any, target?: string) {
  eventBus.publish({
    type,
    source,
    target,
    data,
    timestamp: Date.now()
  });
}