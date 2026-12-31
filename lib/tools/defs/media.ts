import { AudioLines, AudioWaveform, Drum, FileMusic, Film, Gauge, ImagePlay, Mic, Radio, Scissors } from 'lucide-react';
import type { ToolDefinition } from '../types';

const PRIVATE: [string, string] = ['Is my file uploaded?', 'No. It is processed on your own device. Only the media engine is downloaded, once, from this site.'];
const SLOW: [string, string] = ['Why does it take a while?', 'Your own device does the work, so long files take longer on a phone than on a computer. Keep this page open until it finishes.'];
const ENGINE = 'Uses FFmpeg, free software under the GNU GPL.';

export const AUDIO_TOOLS: ToolDefinition[] = [
  {
    category: 'audio', slug: 'convert', name: 'Audio converter', icon: FileMusic,
    description: 'Change recordings and music between MP3, M4A, OGG and WAV.',
    keywords: ['mp3', 'wav', 'ogg', 'm4a', 'opus', 'convert', 'audio', 'music', 'voice', 'whatsapp'], input: 'One or more audio files', output: 'Audio in the format you pick', maxFileMb: 200,
    steps: ['Add one or more audio files.', 'Choose a format and quality.', 'Convert, then download.'],
    faq: [
      ['Which format should I pick?', 'MP3 plays on everything. WAV keeps every detail but is about ten times bigger, so use it only for editing.'],
      ['Can it open WhatsApp voice notes?', 'Yes. They are usually .opus or .ogg files. Convert them to MP3 to play them anywhere.'],
      ['Does converting improve the sound?', 'No. Detail lost in a small MP3 can’t come back, even in a bigger format.'],
      PRIVATE, SLOW,
    ],
    limits: `Audio up to 200 MB each, in most common formats. Files with copy protection won’t open. ${ENGINE}`,
  },
  {
    category: 'audio', slug: 'trim', name: 'Audio trimmer', icon: Scissors,
    description: 'Cut a recording or song down to the part you need, using its waveform.',
    keywords: ['cut', 'trim', 'ringtone', 'clip', 'audio', 'waveform', 'shorten'], input: 'One audio file', output: 'The part you kept', maxFileMb: 200,
    steps: ['Add an audio file.', 'Move the start and end, or type exact times.', 'Play the part to check it.', 'Trim and download.'],
    faq: [
      ['What do the tall bars mean?', 'Loud moments. Flat stretches are silence, which are good places to cut.'],
      ['Can I cut out the middle?', 'Not in one go. This tool keeps one part, so trim the two ends you want as separate files.'],
      ['Is the format the same afterwards?', 'MP3, M4A, OGG and WAV stay as they are. Other formats are saved as MP3.'],
      PRIVATE,
    ],
    limits: `Audio up to 200 MB that your browser can play. ${ENGINE}`,
  },
  {
    category: 'audio', slug: 'normalise', name: 'Volume normaliser', icon: AudioLines,
    description: 'Make a quiet or uneven recording comfortable to listen to.',
    keywords: ['volume', 'loud', 'quiet', 'louder', 'lecture', 'audio', 'normalize', 'level'], input: 'One audio file', output: 'The same audio at an even level', maxFileMb: 200,
    steps: ['Add an audio file.', 'Choose how loud it should be.', 'Listen to both versions, then download.'],
    faq: [
      ['How is this different from turning the volume up?', 'It lifts quiet parts more than loud ones, and stops loud parts from crackling.'],
      ['What is LUFS?', 'The unit broadcasters use for how loud something sounds. −14 is loud and −23 is quiet. The tool measures your file before and after.'],
      ['Will it remove background noise?', 'No. Silent gaps are left alone, but noise behind a quiet voice gets louder with it. Recording closer to the speaker helps most.'],
      ['Which level should I choose?', 'Standard suits speech. Loud matches the level music apps aim for.'],
      PRIVATE,
    ],
    limits: `Audio up to 200 MB. Each file is measured several times, so allow a few minutes for long recordings. ${ENGINE}`,
  },
  {
    category: 'audio', slug: 'speed', name: 'Audio speed changer', icon: Gauge,
    description: 'Speed up a lecture or slow down a song without changing the pitch.',
    keywords: ['speed', 'faster', 'slower', 'tempo', 'lecture', 'practice', 'audio', 'pitch'], input: 'One audio file', output: 'The same audio, faster or slower', maxFileMb: 200,
    steps: ['Add an audio file.', 'Choose a speed. 1.25× is a gentle start for lectures.', 'Change it, listen, then download.'],
    faq: [
      ['Will voices sound squeaky?', 'No. The pitch stays the same, only the timing changes.'],
      ['How fast can I listen?', 'Most people follow speech well at 1.25× to 1.5×. Slow down when the subject is new.'],
      ['Why does very slow audio sound strange?', 'The tool has to invent the sound in between. Below about 0.7× you may hear an echo.'],
      PRIVATE,
    ],
    limits: `Half to double speed. Audio up to 200 MB. ${ENGINE}`,
  },
  {
    category: 'audio', slug: 'recorder', name: 'Voice recorder', icon: Mic,
    description: 'Record notes, practice or an interview straight from your browser.',
    keywords: ['record', 'voice', 'microphone', 'interview', 'notes', 'audio', 'dictation'], input: 'Your microphone', output: 'An audio file',
    steps: ['Press Record and allow the microphone.', 'Pause whenever you need to.', 'Stop, listen back, then download it or make an MP3.'],
    faq: [
      ['Who can hear my recording?', 'Only you. It is held on this page and never sent anywhere. Closing the page without downloading deletes it.'],
      ['Why is the file a .webm?', 'It is the format your browser records in. Use “Make it an MP3” if another app won’t open it.'],
      ['Does it keep going if my phone locks?', 'Usually not. Phones stop web pages when the screen turns off, so keep it on.'],
      ['How do I block the microphone again?', 'Open the site settings from the icon beside the web address, and change Microphone to Block.'],
    ],
    limits: 'Long recordings use memory, so download at least every hour or so.',
  },
  {
    category: 'audio', slug: 'metronome', name: 'Metronome', icon: Drum,
    description: 'Practise music in time, with an accent on the first beat.',
    keywords: ['tempo', 'bpm', 'beat', 'music', 'practice', 'rhythm', 'tala'], input: 'A tempo', output: 'A steady click',
    steps: ['Set the tempo, or tap it with the button.', 'Choose the beats in a bar.', 'Press Start and play along.'],
    faq: [
      ['How accurate is it?', 'Clicks are timed by the sound hardware, so they stay steady even when the page is busy.'],
      ['How do I find the tempo of a song?', 'Tap the button on each beat. After four or five taps the number settles.'],
      ['Can I use it for Indian talas?', 'It accents only the first beat, so it works as a simple count. It doesn’t mark the inner divisions of a tala.'],
    ],
    limits: '30 to 300 beats a minute, and up to 7 beats in a bar.',
  },
  {
    category: 'audio', slug: 'tone-generator', name: 'Tone generator', icon: Radio,
    description: 'Play an exact pitch to tune an instrument, test speakers or learn about sound.',
    keywords: ['frequency', 'hertz', 'sound', 'tuning', 'pitch', 'physics', 'speaker', 'audio'], input: 'A frequency', output: 'A steady tone',
    steps: ['Turn your volume down first.', 'Set the frequency with the slider or box.', 'Press Play and raise the volume slowly.'],
    faq: [
      ['What note is 440 Hz?', 'The A above middle C, which most orchestras tune to. The nearest note is shown as you move the slider.'],
      ['Why can’t I hear the highest tones?', 'Hearing at the top of the range fades with age, and many phone speakers can’t play them. Don’t turn the volume up to check.'],
      ['What is the difference between the sounds?', 'A sine wave is a single pure frequency. The others add higher ones on top, which makes them sound brighter.'],
    ],
    limits: '20 Hz to 20,000 Hz. Small speakers can’t play the lowest notes.',
  },
];

export const VIDEO_TOOLS: ToolDefinition[] = [
  {
    category: 'video', slug: 'extract-audio', name: 'Video to MP3', icon: AudioWaveform,
    description: 'Save the sound from a video as an MP3, for listening on the go.',
    keywords: ['extract', 'audio', 'mp3', 'video', 'mp4', 'convert', 'lecture', 'sound'], input: 'One video file', output: 'An MP3', maxFileMb: 300,
    steps: ['Add a video from your device.', 'Choose the quality.', 'Get the audio and download it.'],
    faq: [
      ['Can I paste a YouTube link?', 'No. It only works with video files you already have. Downloading from YouTube usually breaks its rules.'],
      ['Which quality is right for a lecture?', '96 kbps is fine for speech, and an hour takes about 43 MB.'],
      PRIVATE, SLOW,
    ],
    limits: `Video up to 300 MB in most common formats. ${ENGINE}`,
  },
  {
    category: 'video', slug: 'trim', name: 'Video trimmer', icon: Film,
    description: 'Keep only the part of a video you need.',
    keywords: ['cut', 'trim', 'clip', 'video', 'mp4', 'shorten'], input: 'One video file', output: 'A shorter video', maxFileMb: 300,
    steps: ['Add a video.', 'Set the start and end.', 'Choose a fast or exact cut.', 'Trim and download.'],
    faq: [
      ['Should I choose fast or exact?', 'Try fast first. It takes seconds and keeps full quality. If the start is a little early, use exact.'],
      ['Why is exact so slow?', 'Every frame is drawn again. A one-minute clip can take several minutes on a phone.'],
      PRIVATE,
    ],
    limits: `Video up to 300 MB that your browser can play. ${ENGINE}`,
  },
  {
    category: 'video', slug: 'gif', name: 'Video to GIF', icon: ImagePlay,
    description: 'Turn a few seconds of video into a looping picture.',
    keywords: ['gif', 'animation', 'loop', 'meme', 'video', 'convert'], input: 'One video file', output: 'A GIF', maxFileMb: 300,
    steps: ['Add a video.', 'Choose up to 15 seconds.', 'Pick a width and smoothness.', 'Create the GIF and download it.'],
    faq: [
      ['Why is my GIF bigger than the video?', 'GIF is an old format that stores every frame almost whole. Make it shorter, narrower or less smooth.'],
      ['Why do the colours look different?', 'A GIF can only hold 256 colours. The tool picks the best ones for your clip.'],
      ['Does it have sound?', 'No. GIFs are always silent.'],
      PRIVATE,
    ],
    limits: `Up to 15 seconds from a video of up to 300 MB. ${ENGINE}`,
  },
];
