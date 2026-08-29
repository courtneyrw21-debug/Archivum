import { UserVoiceProfile, VoiceRecordingItem } from '../types';

export const DEFAULT_USER_VOICE_PROFILE: UserVoiceProfile = {
  id: 'user-my-voice-profile',
  name: 'Courtney',
  isMyVoiceActive: true,
  systemVoiceURI: '',
  pitch: 1.0,
  speed: 0.95,
  vocalStyle: 'natural',
  childName: 'My Child',
  bedtimeGreeting: 'Goodnight sweet angel, listen to the story of the stars and heavenly gates.',
  lastUpdated: Date.now(),
};

const PROFILE_STORAGE_KEY = 'seeker_user_voice_profile';
const RECORDINGS_STORAGE_KEY = 'seeker_user_voice_recordings';

export const loadUserVoiceProfile = (): UserVoiceProfile => {
  if (typeof window === 'undefined') return DEFAULT_USER_VOICE_PROFILE;
  try {
    const saved = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_USER_VOICE_PROFILE, ...JSON.parse(saved) };
    }
  } catch (err) {
    console.error('Failed to load user voice profile:', err);
  }
  return DEFAULT_USER_VOICE_PROFILE;
};

export const saveUserVoiceProfile = (profile: UserVoiceProfile): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (err) {
    console.error('Failed to save user voice profile:', err);
  }
};

export const loadUserVoiceRecordings = (): VoiceRecordingItem[] => {
  if (typeof window === 'undefined') return [];
  try {
    const saved = localStorage.getItem(RECORDINGS_STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.error('Failed to load user voice recordings:', err);
  }
  return [];
};

export const saveUserVoiceRecordings = (recordings: VoiceRecordingItem[]): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(RECORDINGS_STORAGE_KEY, JSON.stringify(recordings));
  } catch (err) {
    console.error('Failed to save user voice recordings:', err);
  }
};

/**
 * Converts a Blob to a base64 Data URL for persistent storage in localStorage
 */
export const blobToDataURL = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve(reader.result as string);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * Gets all speech synthesis voices available on the device
 */
export const getAvailableBrowserVoices = (): Promise<SpeechSynthesisVoice[]> => {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve([]);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }

    const onVoicesChanged = () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      resolve(window.speechSynthesis.getVoices());
    };

    window.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    // Fallback timeout in case voiceschanged never fires
    setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 500);
  });
};
