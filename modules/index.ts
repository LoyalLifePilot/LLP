/**
 * Module barrel. Importing this file registers every enabled module.
 * To add a feature: create modules/<name>/index.ts that calls registry.register(),
 * then import it here. To remove a feature: delete the import line.
 */
import './core';
import './auth';
import './profile';
import './onboarding';
import './dashboard';
import './advisor';
import './career';
import './agent';
import './updates';
export { registry, bus, getAppContext, bootstrapModules } from './core';
