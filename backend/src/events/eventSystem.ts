import { EventEmitter } from 'events';
import { EventType, Event } from '../types';

/**
 * Event system for handling application events
 */
class EventSystem {
  private emitter: EventEmitter;

  constructor() {
    this.emitter = new EventEmitter();
    // Increase max listeners to avoid warnings
    this.emitter.setMaxListeners(50);
  }

  /**
   * Publish an event
   * @param type Event type
   * @param payload Event payload
   */
  publish(type: EventType, payload: any): void {
    const event: Event = {
      type,
      payload,
      timestamp: new Date(),
    };
    
    this.emitter.emit(type, event);
    // Also emit to wildcard listeners
    this.emitter.emit('*', event);
  }

  /**
   * Subscribe to a specific event type
   * @param type Event type or '*' for all events
   * @param handler Event handler function
   */
  subscribe(type: EventType | '*', handler: (event: Event) => void): void {
    this.emitter.on(type, handler);
  }

  /**
   * Subscribe to an event type once
   * @param type Event type or '*' for all events
   * @param handler Event handler function
   */
  subscribeOnce(type: EventType | '*', handler: (event: Event) => void): void {
    this.emitter.once(type, handler);
  }

  /**
   * Unsubscribe from an event type
   * @param type Event type or '*' for all events
   * @param handler Event handler function
   */
  unsubscribe(type: EventType | '*', handler: (event: Event) => void): void {
    this.emitter.off(type, handler);
  }

  /**
   * Remove all listeners for an event type
   * @param type Event type or '*' for all events
   */
  removeAllListeners(type?: EventType | '*'): void {
    if (type) {
      this.emitter.removeAllListeners(type);
    } else {
      this.emitter.removeAllListeners();
    }
  }
}

// Export singleton instance
export default new EventSystem();
