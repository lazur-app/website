import type { ReactNode } from "react";
import { AiTool } from "@/components/free-tools/AiTool";
import { AI_TOOLS } from "@/components/free-tools/ai-config";
import { GamepadTester } from "@/components/free-tools/GamepadTester";
import { TouchScreenTest } from "@/components/free-tools/TouchScreenTest";
import { ToneGenerator } from "@/components/free-tools/ToneGenerator";
import { WhiteScreen } from "@/components/free-tools/WhiteScreen";
import { OnlineMirror } from "@/components/free-tools/OnlineMirror";
import { OnlineNotepad } from "@/components/free-tools/OnlineNotepad";
import { AimTrainer } from "@/components/free-tools/AimTrainer";
import { ScreenResolution } from "@/components/free-tools/ScreenResolution";
import { RefreshRateTest } from "@/components/free-tools/RefreshRateTest";
import { OnlineTuner } from "@/components/free-tools/OnlineTuner";
import { OnlineTimer } from "@/components/free-tools/OnlineTimer";
import { ColorConverter } from "@/components/free-tools/ColorConverter";
import { QrCodeGenerator } from "@/components/free-tools/QrCodeGenerator";
import { CaseConverter } from "@/components/free-tools/CaseConverter";
import { ClickSpeedTest } from "@/components/free-tools/ClickSpeedTest";
import { ColorPicker } from "@/components/free-tools/ColorPicker";
import { DeadPixelTest } from "@/components/free-tools/DeadPixelTest";
import { DecibelMeter } from "@/components/free-tools/DecibelMeter";
import { Dictation } from "@/components/free-tools/Dictation";
import { DictationPractice } from "@/components/free-tools/DictationPractice";
import { EmailSignature } from "@/components/free-tools/EmailSignature";
import { KeyboardTest } from "@/components/free-tools/KeyboardTest";
import { MicTest } from "@/components/free-tools/MicTest";
import { MouseTest } from "@/components/free-tools/MouseTest";
import { PronunciationChecker } from "@/components/free-tools/PronunciationChecker";
import { ReactionTimeTest } from "@/components/free-tools/ReactionTimeTest";
import { ReadPdfAloud } from "@/components/free-tools/ReadPdfAloud";
import { ScreenRecorder } from "@/components/free-tools/ScreenRecorder";
import { SpeakerTest } from "@/components/free-tools/SpeakerTest";
import { Teleprompter } from "@/components/free-tools/Teleprompter";
import { TextCompare } from "@/components/free-tools/TextCompare";
import { TextToSpeech } from "@/components/free-tools/TextToSpeech";
import { TypingSpeedTest } from "@/components/free-tools/TypingSpeedTest";
import { VoiceRecorder } from "@/components/free-tools/VoiceRecorder";
import { VoiceTyping } from "@/components/free-tools/VoiceTyping";
import { WebcamTest } from "@/components/free-tools/WebcamTest";
import { WordCounter } from "@/components/free-tools/WordCounter";
import { WordsToMinutes } from "@/components/free-tools/WordsToMinutes";

type Props = { page?: string };

/**
 * Hand-built widgets (device tests, browser speech, text utilities). Every other tool is an
 * AI tool rendered by the shared AiTool template from components/free-tools/ai-config.ts.
 */
const CUSTOM: Record<string, (p: Props) => ReactNode> = {
  "mic-test": () => <MicTest />,
  "webcam-test": (p) => <WebcamTest {...p} />,
  "speaker-test": (p) => <SpeakerTest {...p} />,
  "keyboard-test": (p) => <KeyboardTest {...p} />,
  "click-speed-test": (p) => <ClickSpeedTest {...p} />,
  "dead-pixel-test": (p) => <DeadPixelTest {...p} />,
  "screen-recorder": (p) => <ScreenRecorder {...p} />,
  dictation: (p) => <Dictation {...p} />,
  "voice-typing": (p) => <VoiceTyping {...p} />,
  "voice-recorder": (p) => <VoiceRecorder {...p} />,
  "text-to-speech": (p) => <TextToSpeech {...p} />,
  "pronunciation-checker": (p) => <PronunciationChecker {...p} />,
  "dictation-practice": (p) => <DictationPractice {...p} />,
  teleprompter: (p) => <Teleprompter {...p} />,
  "words-to-minutes": (p) => <WordsToMinutes {...p} />,
  "word-counter": (p) => <WordCounter {...p} />,
  "color-picker": (p) => <ColorPicker {...p} />,
  "email-signature": (p) => <EmailSignature {...p} />,
  "read-pdf-aloud": (p) => <ReadPdfAloud {...p} />,
  "typing-speed-test": (p) => <TypingSpeedTest {...p} />,
  "mouse-test": (p) => <MouseTest {...p} />,
  "decibel-meter": (p) => <DecibelMeter {...p} />,
  "reaction-time-test": (p) => <ReactionTimeTest {...p} />,
  "case-converter": (p) => <CaseConverter {...p} />,
  "text-compare": (p) => <TextCompare {...p} />,
  "aim-trainer": () => <AimTrainer />,
  "screen-resolution": () => <ScreenResolution />,
  "refresh-rate-test": () => <RefreshRateTest />,
  "online-tuner": (p) => <OnlineTuner {...p} />,
  "online-timer": (p) => <OnlineTimer {...p} />,
  "color-converter": (p) => <ColorConverter {...p} />,
  "qr-code-generator": (p) => <QrCodeGenerator {...p} />,
  "gamepad-tester": () => <GamepadTester />,
  "touch-screen-test": () => <TouchScreenTest />,
  "tone-generator": (p) => <ToneGenerator {...p} />,
  "white-screen": (p) => <WhiteScreen {...p} />,
  "online-mirror": (p) => <OnlineMirror {...p} />,
  "online-notepad": () => <OnlineNotepad />,
};

export function renderWidget(subdomain: string, page?: string): ReactNode {
  const custom = CUSTOM[subdomain];
  if (custom) return custom({ page });
  if (AI_TOOLS[subdomain]) return <AiTool tool={subdomain} />;
  return null;
}
