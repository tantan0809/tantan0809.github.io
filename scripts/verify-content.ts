import { appRoot } from './context.ts';
import { verifyPublicContent } from '../src/lib/public-content.ts';

console.log('Public content:', verifyPublicContent(appRoot));
