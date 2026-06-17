/**
 * Wrapper locale per syncPropertyCalendar
 * Evita problemi di rootDir durante la compilazione TypeScript
 */

export async function syncPropertyCalendar(propertyId: string, icalUrl: string) {
  try {
    // Usa require dinamico per evitare problemi di type checking con rootDir
    const syncModule = require('../../../packages/sync-engine/dist/syncService') as any;
    return await syncModule.syncPropertyCalendar(propertyId, icalUrl);
  } catch (error) {
    console.error('❌ Sync failed:', error);
    // Fallback - non vogliamo bloccare la richiesta se il sync fallisce
    return null;
  }
}
