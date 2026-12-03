import release from '../data/profile-release.json';
import { approvedProfile } from './profile-schema.ts';

export const publicProfile = approvedProfile(release);
