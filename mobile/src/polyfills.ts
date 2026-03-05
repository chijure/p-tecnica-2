import 'zone.js';

// Node core polyfills for web build (jeep-sqlite)
import { Buffer } from 'buffer';
(window as any).Buffer = Buffer;
// crypto-browserify is resolved via tsconfig paths; browsers already expose window.crypto.
// Do not override it because some runtimes expose crypto as a readonly getter.
