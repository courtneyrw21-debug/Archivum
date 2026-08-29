import React, { useState, useEffect, useRef } from 'react';
import { Manuscript, UserVoiceProfile, VoiceRecordingItem } from '../types';
import { VOICE_OPTIONS } from '../data/manuscripts';
import {
  Play,
  Square,
  Volume2,
  Mic,
  User,
  Sparkles,
  Trash2,
  AudioLines,
  Radio,
  Heart,
  Moon,
  Baby,
  Download,
  Clock,
  CheckCircle2,
  Bookmark,
  Share2,
  VolumeX,
} from 'lucide-react';
import {
  loadUserVoiceProfile,
  saveUserVoiceProfile,
  loadUserVoiceRecordings,
  saveUserVoiceRecordings,
  blobToDataURL,
  getAvailableBrowserVoices,
} from '../utils/voiceUtils';
import { AudioFrequencyVisualizer } from './AudioFrequencyVisualizer';

interface TtsControllerProps {
  currentManuscript: Manuscript;
  selectedLineIndex: number | null;
  onPlayStateChange?: (isPlaying: boolean) => void;
}

export const TtsController: React.FC<TtsControllerProps> = ({
  currentManuscript,
  selectedLineIndex,
  onPlayStateChange,
}) => {
  // Navigation tabs: 'parent-studio' (default for reading to children), 'profile', 'saved-stories', 'all-voices'
  const [viewTab, setViewTab] = useState<'parent-studio' | 'profile' | 'saved-stories' | 'all-voices'>('parent-studio');
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>('user-my-voice');

  // User Custom Voice Profile
  const [userProfile, setUserProfile] = useState<UserVoiceProfile>(loadUserVoiceProfile);
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedSystemVoiceURI, setSelectedSystemVoiceURI] = useState<string>('');

  // Parent & Child Dedication Details
  const [childNameInput, setChildNameInput] = useState<string>(userProfile.childName || 'My Child');
  const [bedtimeNote, setBedtimeNote] = useState<string>(
    userProfile.bedtimeGreeting || 'Read with eternal love for bedtime.'
  );

  // Audio Playback state
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [audioStatus, setAudioStatus] = useState<string>('Voice engine calibrated');
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  // Microphone Recording & Live Frequency Visualizer state
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [recordingSeconds, setRecordingSeconds] = useState<number>(0);
  const [mediaStream, setMediaStream] = useState<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  // Saved recordings
  const [recordings, setRecordings] = useState<VoiceRecordingItem[]>(loadUserVoiceRecordings);
  const [playingRecordingId, setPlayingRecordingId] = useState<string | null>(null);
  const [sleepTimerMinutes, setSleepTimerMinutes] = useState<number | null>(null);
  const sleepTimerRef = useRef<number | null>(null);

  const activeVoiceOption =
    VOICE_OPTIONS.find((v) => v.id === selectedVoiceId) || VOICE_OPTIONS[0];

  // Fetch available system voices on mount
  useEffect(() => {
    getAvailableBrowserVoices().then((voices) => {
      setAvailableVoices(voices);
      if (userProfile.systemVoiceURI) {
        setSelectedSystemVoiceURI(userProfile.systemVoiceURI);
      } else if (voices.length > 0) {
        const preferred =
          voices.find((v) => v.lang.startsWith('en') && /natural|samantha|karen|alex/i.test(v.name)) ||
          voices.find((v) => v.lang.startsWith('en')) ||
          voices[0];
        setSelectedSystemVoiceURI(preferred.voiceURI);
      }
    });
  }, [userProfile.systemVoiceURI]);

  // Persist user profile updates
  useEffect(() => {
    saveUserVoiceProfile(userProfile);
  }, [userProfile]);

  // Persist recordings
  useEffect(() => {
    saveUserVoiceRecordings(recordings);
  }, [recordings]);

  // Clean up speech, timer, and streams on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
      if (sleepTimerRef.current) {
        clearTimeout(sleepTimerRef.current);
      }
      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
      }
      if (audioElementRef.current) {
        audioElementRef.current.pause();
      }
    };
  }, [mediaStream]);

  // Filter current manuscript recordings
  const currentManuscriptRecordings = recordings.filter(
    (r) =>
      r.manuscriptId === currentManuscript.id &&
      (selectedLineIndex === null ? r.lineIndex === null : r.lineIndex === selectedLineIndex)
  );

  const handleStopAudio = () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current.currentTime = 0;
    }
    if (sleepTimerRef.current) {
      clearTimeout(sleepTimerRef.current);
      sleepTimerRef.current = null;
    }
    setIsPlaying(false);
    setPlayingRecordingId(null);
    onPlayStateChange?.(false);
    setAudioStatus('Audio playback stopped');
  };

  const handlePlayAudio = () => {
    if (isPlaying) {
      handleStopAudio();
      return;
    }

    // If there is a recorded bedtime reading in parent's voice for this line, play it
    if (selectedVoiceId === 'user-my-voice' && currentManuscriptRecordings.length > 0) {
      const rec = currentManuscriptRecordings[0];
      playRecordedAudio(
        rec.audioBlobUrl,
        rec.id,
        `Playing bedtime story read by ${userProfile.name} for ${rec.childName || 'their child'}`
      );
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setAudioStatus('Speech synthesis active');
      setIsPlaying(true);
      onPlayStateChange?.(true);
      setTimeout(() => {
        setIsPlaying(false);
        onPlayStateChange?.(false);
        setAudioStatus('Playback complete');
      }, 3000);
      return;
    }

    window.speechSynthesis.cancel();

    let textToSpeak = '';
    if (selectedLineIndex !== null && currentManuscript.englishTranslation[selectedLineIndex]) {
      textToSpeak = `Line ${selectedLineIndex + 1}: ${currentManuscript.englishTranslation[selectedLineIndex]}`;
    } else {
      textToSpeak = `${currentManuscript.title}. Repository: ${currentManuscript.repository}. Origin: ${currentManuscript.origin}, dated ${currentManuscript.date}. ${currentManuscript.audioNarration}`;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);

    if (selectedVoiceId === 'user-my-voice') {
      utterance.pitch = userProfile.pitch;
      utterance.rate = userProfile.speed;

      if (selectedSystemVoiceURI && availableVoices.length > 0) {
        const matchingVoice = availableVoices.find((v) => v.voiceURI === selectedSystemVoiceURI);
        if (matchingVoice) {
          utterance.voice = matchingVoice;
        }
      }
    } else {
      utterance.pitch = userProfile.pitch;
      utterance.rate = userProfile.speed;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const preferredVoice = voices.find(
          (v) =>
            v.lang.startsWith('en') &&
            (activeVoiceOption.gender === 'Female' ? /female|zira|samantha|karen/i.test(v.name) : true)
        );
        if (preferredVoice) {
          utterance.voice = preferredVoice;
        }
      }
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      onPlayStateChange?.(true);
      const voiceLabel =
        selectedVoiceId === 'user-my-voice' ? `${userProfile.name}'s Bedtime Voice` : activeVoiceOption.name;
      setAudioStatus(`Reading with ${voiceLabel}...`);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      onPlayStateChange?.(false);
      setAudioStatus('Bedtime reading completed');
    };

    utterance.onerror = () => {
      setIsPlaying(false);
      onPlayStateChange?.(false);
      setAudioStatus('Playback finished');
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handleTestMyVoice = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();

    const sampleText = `Hello ${childNameInput || 'sweet child'}, I am ${userProfile.name}. Whenever you want to hear a story, I am right here with you.`;
    const utterance = new SpeechSynthesisUtterance(sampleText);
    utterance.pitch = userProfile.pitch;
    utterance.rate = userProfile.speed;

    if (selectedSystemVoiceURI && availableVoices.length > 0) {
      const matchingVoice = availableVoices.find((v) => v.voiceURI === selectedSystemVoiceURI);
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }
    }

    utterance.onstart = () => {
      setIsPlaying(true);
      onPlayStateChange?.(true);
      setAudioStatus(`Testing ${userProfile.name}'s Bedtime Voice...`);
    };
    utterance.onend = () => {
      setIsPlaying(false);
      onPlayStateChange?.(false);
      setAudioStatus(`Calibrated as ${userProfile.name}'s Bedtime Voice`);
    };
    utterance.onerror = () => {
      setIsPlaying(false);
      onPlayStateChange?.(false);
      setAudioStatus('Test ended');
    };

    window.speechSynthesis.speak(utterance);
  };

  // --- Real-time Microphone Recording Handlers ---
  const handleStartRecording = async () => {
    try {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setAudioStatus('Microphone recording not supported on this device');
        return;
      }

      handleStopAudio();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      setMediaStream(stream);

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const dataUrl = await blobToDataURL(audioBlob);

        const targetVerseTitle =
          selectedLineIndex !== null
            ? `${currentManuscript.shelfmark} — Verse ${selectedLineIndex + 1}`
            : `${currentManuscript.title} (Bedtime Story Reading)`;

        const newRec: VoiceRecordingItem = {
          id: `bedtime-rec-${Date.now()}`,
          manuscriptId: currentManuscript.id,
          lineIndex: selectedLineIndex,
          audioBlobUrl: dataUrl,
          timestamp: Date.now(),
          durationSeconds: recordingSeconds || 1,
          title: targetVerseTitle,
          childName: childNameInput.trim() || 'My Child',
          dedicationNote: bedtimeNote.trim() || `Read with love by ${userProfile.name}`,
          isBedtimeStory: true,
        };

        setRecordings((prev) => [newRec, ...prev]);
        setAudioStatus(`Saved your bedtime story recording for ${childNameInput || 'your child'}!`);

        // Stop stream tracks
        stream.getTracks().forEach((track) => track.stop());
        setMediaStream(null);
      };

      mediaRecorder.start(100);
      setIsRecording(true);
      setRecordingSeconds(0);
      setAudioStatus(`Recording ${userProfile.name}'s voice for ${childNameInput || 'your child'}...`);

      timerRef.current = window.setInterval(() => {
        setRecordingSeconds((sec) => sec + 1);
      }, 1000);
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      console.error('Error starting audio recording:', err);
      setAudioStatus(`Microphone access needed: ${errorMessage}`);
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
  };

  const playRecordedAudio = (blobUrl: string, id: string, label: string) => {
    if (typeof window === 'undefined') return;
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }

    if (audioElementRef.current) {
      audioElementRef.current.pause();
    }

    const audio = new Audio(blobUrl);
    audioElementRef.current = audio;

    audio.onplay = () => {
      setIsPlaying(true);
      setPlayingRecordingId(id);
      onPlayStateChange?.(true);
      setAudioStatus(label);

      // Handle Bedtime Sleep Timer if set
      if (sleepTimerMinutes && sleepTimerMinutes > 0) {
        if (sleepTimerRef.current) clearTimeout(sleepTimerRef.current);
        sleepTimerRef.current = window.setTimeout(() => {
          handleStopAudio();
          setAudioStatus('Bedtime sleep timer activated. Sweet dreams!');
        }, sleepTimerMinutes * 60 * 1000);
      }
    };

    audio.onended = () => {
      setIsPlaying(false);
      setPlayingRecordingId(null);
      onPlayStateChange?.(false);
      setAudioStatus('Finished playing parent bedtime story');
    };

    audio.onerror = () => {
      setIsPlaying(false);
      setPlayingRecordingId(null);
      onPlayStateChange?.(false);
      setAudioStatus('Error playing audio file');
    };

    audio.play().catch((err) => {
      console.error('Playback error:', err);
      setIsPlaying(false);
      setPlayingRecordingId(null);
      onPlayStateChange?.(false);
    });
  };

  const handleDeleteRecording = (id: string) => {
    setRecordings((prev) => prev.filter((r) => r.id !== id));
    if (playingRecordingId === id) {
      handleStopAudio();
    }
    setAudioStatus('Bedtime voice recording removed');
  };

  const handleDownloadRecording = (rec: VoiceRecordingItem) => {
    const a = document.createElement('a');
    a.href = rec.audioBlobUrl;
    a.download = `${userProfile.name}_Bedtime_Story_${rec.title.replace(/[^a-zA-Z0-9]/g, '_')}.webm`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setAudioStatus('Downloaded voice recording capsule to your device!');
  };

  return (
    <div
      id="tts-controller-card"
      className="vatican-panel-bg rounded-2xl border border-stone-200/80 shadow-md ring-1 ring-black/[0.02] p-5 flex flex-col gap-4 transition-all text-stone-800"
    >
      {/* Header with Title and Mode Badges */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 shadow-2xs">
            <Heart className="w-4 h-4 fill-amber-500/20 text-amber-700" />
          </div>
          <div>
            <h3 className="font-semibold text-stone-900 text-sm md:text-base font-serif flex items-center gap-1.5">
              <span>Parent Bedtime Reading &amp; Voice Studio</span>
              {isPlaying && <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />}
            </h3>
            <p className="text-[11px] text-stone-500 font-sans">
              Record sacred lore &amp; stories in your voice so your children can listen anytime
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-mono font-bold bg-amber-100 text-amber-950 px-2 py-0.5 rounded-md border border-amber-300 shadow-2xs flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-700" />
            <span>MY VOICE ACTIVE</span>
          </span>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex p-1 bg-stone-100/90 rounded-xl border border-stone-200 text-xs font-medium">
        <button
          onClick={() => {
            setSelectedVoiceId('user-my-voice');
            setViewTab('parent-studio');
          }}
          className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer font-semibold ${
            viewTab === 'parent-studio'
              ? 'bg-white text-stone-900 shadow-xs border border-amber-300/80'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Mic className="w-3.5 h-3.5 text-rose-600" />
          <span>Bedtime Studio &amp; Mic</span>
        </button>

        <button
          onClick={() => {
            setSelectedVoiceId('user-my-voice');
            setViewTab('profile');
          }}
          className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer font-semibold ${
            viewTab === 'profile'
              ? 'bg-white text-stone-900 shadow-xs border border-amber-300/80'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <User className="w-3.5 h-3.5 text-amber-700" />
          <span>My Voice Setup</span>
        </button>

        <button
          onClick={() => setViewTab('saved-stories')}
          className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer font-semibold ${
            viewTab === 'saved-stories'
              ? 'bg-white text-stone-900 shadow-xs border border-amber-300/80'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Moon className="w-3.5 h-3.5 text-indigo-600" />
          <span>Story Vault</span>
          {recordings.length > 0 && (
            <span className="px-1.5 py-0.2 bg-amber-100 text-amber-900 rounded-full text-[9px] font-bold">
              {recordings.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setViewTab('all-voices')}
          className={`flex-1 py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer font-semibold ${
            viewTab === 'all-voices'
              ? 'bg-white text-stone-900 shadow-xs border border-stone-300'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Radio className="w-3.5 h-3.5 text-stone-500" />
          <span>Archival AI</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: PARENT BEDTIME STUDIO & LIVE FREQUENCY VISUALIZER                  */}
      {/* ========================================================================= */}
      {viewTab === 'parent-studio' && (
        <div className="space-y-3.5 animate-in fade-in duration-150">
          {/* Dedication Banner: Parent Name -> Child Name */}
          <div className="p-3 bg-gradient-to-r from-amber-50/90 via-rose-50/70 to-amber-50/90 rounded-xl border border-amber-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-200 border border-amber-400 flex items-center justify-center text-amber-950 font-serif font-bold text-xs shrink-0">
                {userProfile.name.charAt(0) || 'P'}
              </div>
              <div className="text-xs">
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold block">
                  Parent Reader:
                </span>
                <input
                  type="text"
                  value={userProfile.name}
                  onChange={(e) =>
                    setUserProfile((prev) => ({ ...prev, name: e.target.value || 'Parent' }))
                  }
                  placeholder="Parent Name"
                  className="font-serif font-bold text-stone-900 bg-transparent border-b border-dashed border-amber-400 focus:border-amber-600 focus:outline-none w-28 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <Baby className="w-4 h-4 text-rose-500" />
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-rose-800 font-bold block">
                  Reading For (Child):
                </span>
                <input
                  type="text"
                  value={childNameInput}
                  onChange={(e) => {
                    setChildNameInput(e.target.value);
                    setUserProfile((prev) => ({ ...prev, childName: e.target.value }));
                  }}
                  placeholder="Child's Name"
                  className="font-serif font-bold text-stone-900 bg-transparent border-b border-dashed border-rose-400 focus:border-rose-600 focus:outline-none w-28 text-xs"
                />
              </div>
            </div>

            {/* Quick Bedtime Sleep Timer Button */}
            <div className="flex items-center gap-1 text-xs">
              <Clock className="w-3.5 h-3.5 text-stone-500" />
              <select
                value={sleepTimerMinutes ?? ''}
                onChange={(e) => setSleepTimerMinutes(e.target.value ? parseInt(e.target.value) : null)}
                className="text-[11px] bg-white border border-stone-300 rounded px-1.5 py-1 text-stone-700 font-medium"
              >
                <option value="">No Sleep Timer</option>
                <option value="5">5m Sleep Timer</option>
                <option value="15">15m Sleep Timer</option>
                <option value="30">30m Sleep Timer</option>
              </select>
            </div>
          </div>

          {/* REAL-TIME AUDIO FREQUENCY VISUALIZER COMPONENT */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-stone-600 font-bold flex items-center gap-1">
                <AudioLines className="w-3 h-3 text-amber-700" />
                <span>Real-Time Voice Frequency Visualizer</span>
              </span>
              <span className="text-[10px] font-mono text-stone-500">
                {isRecording ? '🔴 Capturing Voice Waveforms' : 'Standby Mode'}
              </span>
            </div>

            {/* The Real-Time Visualizer */}
            <AudioFrequencyVisualizer
              stream={mediaStream}
              isRecording={isRecording}
              isPlaying={isPlaying}
              colorScheme="gold"
              parentReadingMode={true}
            />
          </div>

          {/* Verse Text Prompt Card */}
          <div className="p-3.5 bg-white rounded-xl border border-stone-200 shadow-2xs space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold block">
                  Current Chapter &amp; Verse to Read:
                </span>
                <h4 className="font-serif font-bold text-xs text-stone-900">
                  {selectedLineIndex !== null
                    ? `${currentManuscript.shelfmark} — Verse ${selectedLineIndex + 1}`
                    : `${currentManuscript.title}`}
                </h4>
              </div>

              {isRecording && (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-100 border border-rose-300 text-rose-700 font-mono text-xs font-bold animate-pulse">
                  <span className="w-2 h-2 rounded-full bg-rose-600" />
                  <span>00:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds}</span>
                </div>
              )}
            </div>

            <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200 text-xs text-stone-800 font-serif italic max-h-24 overflow-y-auto leading-relaxed">
              "
              {selectedLineIndex !== null && currentManuscript.englishTranslation[selectedLineIndex]
                ? currentManuscript.englishTranslation[selectedLineIndex]
                : currentManuscript.audioNarration}
              "
            </div>

            {/* Bedtime Story Dedication Note */}
            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-stone-500 font-bold block mb-1">
                Bedtime Message for {childNameInput || 'your child'}:
              </label>
              <input
                type="text"
                value={bedtimeNote}
                onChange={(e) => {
                  setBedtimeNote(e.target.value);
                  setUserProfile((prev) => ({ ...prev, bedtimeGreeting: e.target.value }));
                }}
                placeholder="e.g. Goodnight my angel, dream of the holy stars."
                className="w-full text-xs p-2 rounded-lg border border-stone-300 bg-stone-50 text-stone-800 focus:bg-white focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Record / Stop Action Button */}
            {!isRecording ? (
              <button
                onClick={handleStartRecording}
                className="w-full py-2.5 px-4 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                <span>Start Recording Voice Reading for {childNameInput || 'My Child'}</span>
              </button>
            ) : (
              <button
                onClick={handleStopRecording}
                className="w-full py-2.5 px-4 bg-stone-900 hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer animate-pulse"
              >
                <Square className="w-4 h-4 fill-current text-rose-400" />
                <span>Stop &amp; Save Bedtime Story (00:{recordingSeconds < 10 ? `0${recordingSeconds}` : recordingSeconds})</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: MY VOICE PROFILE SETUP (Pitch, Speed, Device Voices)               */}
      {/* ========================================================================= */}
      {viewTab === 'profile' && (
        <div className="space-y-3.5 animate-in fade-in duration-150">
          <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-300/80 flex items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-amber-200 border border-amber-400 flex items-center justify-center text-amber-950 font-serif font-bold text-sm shrink-0">
                {userProfile.name.charAt(0) || 'M'}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-800 font-bold">
                    Custom Voice Identity
                  </span>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                </div>
                <input
                  type="text"
                  value={userProfile.name}
                  onChange={(e) =>
                    setUserProfile((prev) => ({ ...prev, name: e.target.value || 'Parent' }))
                  }
                  placeholder="Your Name"
                  className="font-serif font-bold text-stone-900 text-sm bg-transparent border-b border-dashed border-stone-400 focus:border-amber-600 focus:outline-none w-36"
                />
              </div>
            </div>

            <button
              onClick={handleTestMyVoice}
              disabled={isPlaying}
              className="px-2.5 py-1.5 bg-amber-200 hover:bg-amber-300 text-amber-950 rounded-lg text-xs font-bold transition-all shadow-2xs flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Test Voice</span>
            </button>
          </div>

          <div>
            <label
              htmlFor="system-voice-select"
              className="text-[10px] uppercase font-bold text-stone-500 block mb-1 tracking-wider"
            >
              Device Natural Vocal Engine
            </label>
            <select
              id="system-voice-select"
              value={selectedSystemVoiceURI}
              onChange={(e) => {
                setSelectedSystemVoiceURI(e.target.value);
                setUserProfile((prev) => ({ ...prev, systemVoiceURI: e.target.value }));
              }}
              className="w-full border border-stone-300 rounded-lg px-2.5 py-1.5 text-xs bg-white text-stone-800 font-medium focus:outline-none focus:border-amber-500 shadow-2xs cursor-pointer truncate"
            >
              {availableVoices.length === 0 && (
                <option value="">Default System Natural Voice</option>
              )}
              {availableVoices.map((v) => (
                <option key={v.voiceURI} value={v.voiceURI}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>

          <div className="flex gap-3">
            <div className="flex-1 p-2.5 bg-stone-50 rounded-lg border border-stone-200 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] uppercase font-bold text-stone-500 block tracking-wider">
                  Pitch
                </label>
                <span className="text-[10px] font-mono font-bold text-stone-700">
                  {userProfile.pitch.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={userProfile.pitch}
                onChange={(e) =>
                  setUserProfile((prev) => ({ ...prev, pitch: parseFloat(e.target.value) }))
                }
                className="w-full h-1.5 bg-stone-200 rounded-full cursor-pointer accent-amber-600"
              />
            </div>

            <div className="flex-1 p-2.5 bg-stone-50 rounded-lg border border-stone-200 shadow-2xs">
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] uppercase font-bold text-stone-500 block tracking-wider">
                  Speed
                </label>
                <span className="text-[10px] font-mono font-bold text-stone-700">
                  {userProfile.speed.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={userProfile.speed}
                onChange={(e) =>
                  setUserProfile((prev) => ({ ...prev, speed: parseFloat(e.target.value) }))
                }
                className="w-full h-1.5 bg-stone-200 rounded-full cursor-pointer accent-amber-600"
              />
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: STORY VAULT & SAVED BEDTIME RECORDINGS FOR CHILDREN                 */}
      {/* ========================================================================= */}
      {viewTab === 'saved-stories' && (
        <div className="space-y-3 animate-in fade-in duration-150">
          <div className="p-3 bg-indigo-50/80 rounded-xl border border-indigo-200/80 flex items-center justify-between text-xs text-indigo-950">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-indigo-600" />
              <div>
                <strong className="block font-serif">Bedtime Story Archive</strong>
                <span className="text-[11px] text-indigo-700">
                  Recordings preserved so children can hear mom &amp; dad anytime
                </span>
              </div>
            </div>
            <span className="font-mono font-bold text-xs bg-white px-2 py-0.5 rounded-full border border-indigo-200">
              {recordings.length} Story Clips
            </span>
          </div>

          {recordings.length === 0 ? (
            <div className="text-center py-6 border-2 border-dashed border-stone-300 rounded-xl p-4 bg-stone-50/50">
              <Baby className="w-8 h-8 text-stone-400 mx-auto mb-2" />
              <h5 className="font-serif font-bold text-sm text-stone-700">No Bedtime Story Recordings Yet</h5>
              <p className="text-xs text-stone-500 max-w-xs mx-auto mt-1 mb-3">
                Switch to the "Bedtime Studio &amp; Mic" tab to record yourself reading sacred Enoch &amp; Vatican stories.
              </p>
              <button
                onClick={() => setViewTab('parent-studio')}
                className="px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition-all shadow-2xs"
              >
                Open Bedtime Recorder
              </button>
            </div>
          ) : (
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {recordings.map((rec) => {
                const isCurrentPlaying = playingRecordingId === rec.id && isPlaying;
                return (
                  <div
                    key={rec.id}
                    className="p-2.5 bg-white rounded-xl border border-stone-200 flex flex-col gap-2 text-xs shadow-2xs hover:border-amber-300 transition-all"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          <h5 className="font-serif font-bold text-stone-900 truncate text-xs">
                            {rec.title}
                          </h5>
                        </div>
                        <div className="text-[10px] text-stone-500 font-sans mt-0.5">
                          Dedicated for: <strong className="text-amber-800">{rec.childName || 'My Child'}</strong> • {rec.durationSeconds}s
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            if (isCurrentPlaying) {
                              handleStopAudio();
                            } else {
                              playRecordedAudio(rec.audioBlobUrl, rec.id, `Playing bedtime story: ${rec.title}`);
                            }
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                            isCurrentPlaying
                              ? 'bg-rose-600 text-white'
                              : 'bg-amber-100 hover:bg-amber-200 text-amber-950 border border-amber-300'
                          }`}
                        >
                          {isCurrentPlaying ? (
                            <>
                              <Square className="w-3 h-3 fill-current" />
                              <span>Stop</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 fill-current text-amber-700" />
                              <span>Listen</span>
                            </>
                          )}
                        </button>

                        <button
                          onClick={() => handleDownloadRecording(rec)}
                          className="p-1.5 text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
                          title="Download audio capsule to device"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleDeleteRecording(rec.id)}
                          className="p-1.5 text-stone-400 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Delete recording"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {rec.dedicationNote && (
                      <div className="text-[11px] text-stone-600 bg-stone-50 p-1.5 rounded-lg border border-stone-200/80 italic">
                        "{rec.dedicationNote}"
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: ARCHIVAL & GOOGLE CLOUD VOICES                                     */}
      {/* ========================================================================= */}
      {viewTab === 'all-voices' && (
        <div className="space-y-3 animate-in fade-in duration-150">
          <div>
            <label
              htmlFor="voice-select"
              className="text-[10px] uppercase font-bold text-stone-500 block mb-1.5 tracking-wider"
            >
              Select Archival Voice Profile
            </label>
            <select
              id="voice-select"
              value={selectedVoiceId}
              onChange={(e) => setSelectedVoiceId(e.target.value)}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm bg-white text-stone-800 font-medium focus:outline-none focus:border-amber-500 shadow-2xs cursor-pointer"
            >
              {VOICE_OPTIONS.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.name}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-stone-500 mt-1">{activeVoiceOption.description}</p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* PRIMARY PLAYBACK ACTION BUTTON & LIVE STATUS                              */}
      {/* ========================================================================= */}
      {isPlaying && (
        <div className="flex items-center justify-center gap-1.5 py-2.5 bg-amber-50 rounded-lg border border-amber-200 shadow-2xs">
          <div className="w-1 h-3 bg-amber-600 animate-pulse rounded-full" />
          <div className="w-1 h-5 bg-amber-600 animate-pulse delay-75 rounded-full" />
          <div className="w-1 h-7 bg-amber-600 animate-pulse delay-150 rounded-full" />
          <div className="w-1 h-4 bg-amber-600 animate-pulse delay-100 rounded-full" />
          <span className="text-xs font-mono text-amber-900 ml-2 font-bold">
            {selectedVoiceId === 'user-my-voice' ? `${userProfile.name}'s Bedtime Voice Active` : 'Streaming Audio...'}
          </span>
        </div>
      )}

      <button
        onClick={handlePlayAudio}
        id="tts-preview-btn"
        className={`w-full py-2.5 px-4 rounded-xl text-sm font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
          isPlaying
            ? 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-500/20'
            : 'bg-slate-900 hover:bg-slate-800 text-white'
        }`}
      >
        {isPlaying ? (
          <>
            <Square className="w-4 h-4 fill-current" />
            <span>Stop Audio Story</span>
          </>
        ) : (
          <>
            <Play className="w-4 h-4 fill-current text-amber-400" />
            <span>
              {selectedVoiceId === 'user-my-voice'
                ? currentManuscriptRecordings.length > 0
                  ? `Play ${userProfile.name}'s Bedtime Reading for ${childNameInput || 'Child'}`
                  : `Read Aloud with My Voice (${userProfile.name})`
                : selectedLineIndex !== null
                ? `Read Line ${selectedLineIndex + 1} Preview`
                : 'Generate Audio Preview'}
            </span>
          </>
        )}
      </button>

      <div className="text-[11px] text-stone-500 font-mono text-center truncate">
        {audioStatus}
      </div>
    </div>
  );
};
