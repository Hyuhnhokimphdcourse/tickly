// TickMicModule.swift — Tickly
//
// Native microphone capture for the acoustic timegrapher. JavaScript side: src/TickMicModule.ts,
// consumed by src/audio/mic.ts.
//
// - AVAudioSession category `.record`, mode `.measurement`: no automatic gain control and no voice
//   processing (noise suppression, high-pass filter, echo cancellation). Those would flatten the
//   faint, sharp transients of a ticking watch.
// - Optionally prefers the bottom built-in microphone, omnidirectional when the data source offers it.
// - AVAudioEngine input-node tap at the hardware sample rate. Channel 0 goes to JavaScript as base64,
//   little-endian Float32 mono PCM in "onAudio" events.
// - Interruptions (calls, Siri, other apps), media-services resets, engine configuration changes that
//   alter the sample rate, and the app entering the background stop capture and emit "onInterruption",
//   so a measurement never continues across a gap in the samples.

import AVFoundation
import ExpoModulesCore

public class TickMicModule: Module {
  /// One serial queue per process for every AVAudioSession and AVAudioEngine call, so start, stop and
  /// the teardown of an instance replaced on reload run strictly in call order and off the JS thread.
  private static let audioQueue = DispatchQueue(label: "com.hyunhokim.tickly.tickmic", qos: .userInitiated)

  // Touched only on `audioQueue`.
  private var engine: AVAudioEngine?
  private var engineObserver: NSObjectProtocol?
  private var sampleRate: Double = 0
  private var tapBufferSize: AVAudioFrameCount = 4096
  private var interruptedWhileRunning = false

  // Touched only from the module lifecycle hooks.
  private var sessionObservers: [NSObjectProtocol] = []

  public func definition() -> ModuleDefinition {
    Name("TickMic")

    Events("onAudio", "onInterruption")

    OnCreate {
      self.observeSession()
    }

    OnDestroy {
      self.stopObservingSession()
      TickMicModule.audioQueue.async {
        self.stopCapture()
      }
    }

    OnAppEntersBackground {
      // Without a background audio mode iOS suspends capture anyway. Stop explicitly so the
      // measurement ends cleanly instead of resuming later across a gap in the samples.
      TickMicModule.audioQueue.async {
        guard self.engine != nil else {
          return
        }
        self.stopCapture()
        self.sendEvent("onInterruption", ["type": "began"])
      }
    }

    Function("getPermissionStatus") { () -> String in
      return TickMicModule.permissionStatus()
    }

    AsyncFunction("requestPermission") { (promise: Promise) in
      TickMicModule.requestRecordPermission { granted in
        promise.resolve(granted)
      }
    }

    // Resolves with the actual hardware sample rate.
    AsyncFunction("start") { (options: TickMicStartOptions?, promise: Promise) in
      self.startCapture(options ?? TickMicStartOptions(), promise: promise)
    }.runOnQueue(TickMicModule.audioQueue)

    // Idempotent; returns at once and stops on the audio queue, after any start() called before it.
    Function("stop") {
      TickMicModule.audioQueue.async {
        self.stopCapture()
      }
    }
  }

  // MARK: - Permission

  private static func permissionStatus() -> String {
    if #available(iOS 17.0, *) {
      switch AVAudioApplication.shared.recordPermission {
      case .granted:
        return "granted"
      case .denied:
        return "denied"
      case .undetermined:
        return "undetermined"
      @unknown default:
        return "undetermined"
      }
    }
    switch AVAudioSession.sharedInstance().recordPermission {
    case .granted:
      return "granted"
    case .denied:
      return "denied"
    case .undetermined:
      return "undetermined"
    @unknown default:
      return "undetermined"
    }
  }

  private static func requestRecordPermission(_ completion: @escaping (Bool) -> Void) {
    if #available(iOS 17.0, *) {
      AVAudioApplication.requestRecordPermission { granted in
        completion(granted)
      }
    } else {
      AVAudioSession.sharedInstance().requestRecordPermission { granted in
        completion(granted)
      }
    }
  }

  // MARK: - Capture (audioQueue)

  private func startCapture(_ options: TickMicStartOptions, promise: Promise) {
    guard TickMicModule.permissionStatus() == "granted" else {
      promise.reject(MicPermissionException())
      return
    }
    // A second start() restarts cleanly instead of stacking taps.
    teardownEngine()
    interruptedWhileRunning = false

    let session = AVAudioSession.sharedInstance()
    do {
      try session.setCategory(.record, mode: .measurement, options: [])
      if options.useBottomMic {
        selectBottomMicrophone(session)
      }
      if let rate = options.preferredSampleRate, rate.isFinite, rate > 0 {
        // Only a preference: the hardware may keep another rate, which is what start() resolves with.
        try? session.setPreferredSampleRate(rate)
      }
      try session.setActive(true, options: [])
    } catch {
      promise.reject(MicSessionException().causedBy(error))
      return
    }

    // Create the engine after the session is configured, so the input node reports the current hardware.
    let engine = AVAudioEngine()
    let input = engine.inputNode
    let hardwareFormat = input.inputFormat(forBus: 0)
    guard hardwareFormat.sampleRate > 0, hardwareFormat.channelCount > 0 else {
      deactivateSession()
      promise.reject(MicUnavailableException())
      return
    }

    var requestedFrames = options.bufferSize ?? 4096
    if !requestedFrames.isFinite {
      requestedFrames = 4096
    }
    let bufferSize = AVAudioFrameCount(min(max(requestedFrames.rounded(), 256), 32768))

    installTap(on: input, hardwareFormat: hardwareFormat, bufferSize: bufferSize)
    engine.prepare()
    do {
      try engine.start()
    } catch {
      input.removeTap(onBus: 0)
      deactivateSession()
      promise.reject(MicEngineException().causedBy(error))
      return
    }

    self.engine = engine
    self.sampleRate = hardwareFormat.sampleRate
    self.tapBufferSize = bufferSize
    engineObserver = NotificationCenter.default.addObserver(
      forName: NSNotification.Name.AVAudioEngineConfigurationChange,
      object: engine,
      queue: nil
    ) { [weak self] _ in
      TickMicModule.audioQueue.async {
        self?.handleEngineConfigurationChange()
      }
    }
    promise.resolve(hardwareFormat.sampleRate)
  }

  private func installTap(on input: AVAudioInputNode, hardwareFormat: AVAudioFormat, bufferSize: AVAudioFrameCount) {
    // The hardware rate and channel count (the input node cannot resample) in the standard
    // deinterleaved Float32 layout, so channel 0 is one contiguous run of samples.
    let format = AVAudioFormat(
      standardFormatWithSampleRate: hardwareFormat.sampleRate,
      channels: hardwareFormat.channelCount
    ) ?? hardwareFormat
    let rate = format.sampleRate

    input.installTap(onBus: 0, bufferSize: bufferSize, format: format) { [weak self] buffer, _ in
      guard let self, let channels = buffer.floatChannelData else {
        return
      }
      let frames = Int(buffer.frameLength)
      if frames == 0 {
        return
      }
      // Apple devices are little-endian, so the raw Float32 bytes are already what JavaScript decodes.
      let bytes = Data(bytes: channels[0], count: frames * MemoryLayout<Float>.size)
      self.sendEvent("onAudio", [
        "data": bytes.base64EncodedString(),
        "frames": frames,
        "sampleRate": rate
      ])
    }
  }

  private func stopCapture() {
    let wasRunning = engine != nil
    teardownEngine()
    interruptedWhileRunning = false
    if wasRunning {
      deactivateSession()
    }
  }

  private func teardownEngine() {
    if let engineObserver {
      NotificationCenter.default.removeObserver(engineObserver)
      self.engineObserver = nil
    }
    guard let engine else {
      return
    }
    engine.inputNode.removeTap(onBus: 0)
    engine.stop()
    self.engine = nil
  }

  private func deactivateSession() {
    // Lets other apps' audio resume. Failure (for example while another audio object still runs) is harmless.
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
  }

  /// Prefers the built-in microphone's bottom data source, next to the charging port, where a watch laid
  /// against the phone is loudest, with an omnidirectional pattern when the source offers one. Every
  /// step is best effort: without it iOS keeps its default microphone.
  private func selectBottomMicrophone(_ session: AVAudioSession) {
    guard let builtInMic = session.availableInputs?.first(where: { $0.portType == AVAudioSession.Port.builtInMic }) else {
      return
    }
    try? session.setPreferredInput(builtInMic)
    guard let bottom = builtInMic.dataSources?.first(where: { $0.orientation == AVAudioSession.Orientation.bottom }) else {
      return
    }
    if bottom.supportedPolarPatterns?.contains(AVAudioSession.PolarPattern.omnidirectional) == true {
      try? bottom.setPreferredPolarPattern(AVAudioSession.PolarPattern.omnidirectional)
    }
    try? builtInMic.setPreferredDataSource(bottom)
  }

  /// The engine stops itself when the input hardware changes (a route or sample-rate change). Resume in
  /// place only when the rate is unchanged, because the analysis on the JavaScript side was set up for it.
  private func handleEngineConfigurationChange() {
    guard let engine, !engine.isRunning else {
      return
    }
    let input = engine.inputNode
    let hardwareFormat = input.inputFormat(forBus: 0)
    if hardwareFormat.channelCount > 0, abs(hardwareFormat.sampleRate - sampleRate) < 0.5 {
      input.removeTap(onBus: 0)
      installTap(on: input, hardwareFormat: hardwareFormat, bufferSize: tapBufferSize)
      engine.prepare()
      do {
        try engine.start()
        return
      } catch {
        // Fall through and report the interruption.
      }
    }
    stopCapture()
    sendEvent("onInterruption", ["type": "began"])
  }

  // MARK: - Session notifications

  private func observeSession() {
    let center = NotificationCenter.default
    let interruption = center.addObserver(
      forName: AVAudioSession.interruptionNotification,
      object: nil,
      queue: nil
    ) { [weak self] notification in
      self?.handleInterruption(notification)
    }
    let reset = center.addObserver(
      forName: AVAudioSession.mediaServicesWereResetNotification,
      object: nil,
      queue: nil
    ) { [weak self] _ in
      self?.handleMediaServicesReset()
    }
    sessionObservers = [interruption, reset]
  }

  private func stopObservingSession() {
    for observer in sessionObservers {
      NotificationCenter.default.removeObserver(observer)
    }
    sessionObservers = []
  }

  private func handleInterruption(_ notification: Notification) {
    guard let rawKind = notification.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt,
          let kind = AVAudioSession.InterruptionType(rawValue: rawKind) else {
      return
    }
    TickMicModule.audioQueue.async { [weak self] in
      guard let self else {
        return
      }
      switch kind {
      case .began:
        // iOS has already deactivated the session; release the engine and tell JavaScript.
        guard self.engine != nil else {
          return
        }
        self.teardownEngine()
        self.interruptedWhileRunning = true
        self.sendEvent("onInterruption", ["type": "began"])
      case .ended:
        guard self.interruptedWhileRunning else {
          return
        }
        self.interruptedWhileRunning = false
        self.sendEvent("onInterruption", ["type": "ended"])
      @unknown default:
        break
      }
    }
  }

  private func handleMediaServicesReset() {
    TickMicModule.audioQueue.async { [weak self] in
      guard let self else {
        return
      }
      // Every audio object is invalid after a reset. Drop the engine; the next start() configures the
      // session again and builds a new one.
      let wasRunning = self.engine != nil
      let wasInterrupted = self.interruptedWhileRunning
      self.teardownEngine()
      self.interruptedWhileRunning = false
      if wasRunning {
        self.sendEvent("onInterruption", ["type": "began"])
      }
      if wasRunning || wasInterrupted {
        self.sendEvent("onInterruption", ["type": "ended"])
      }
    }
  }
}

// MARK: - Records

/// Options of `TickMic.start(options)`, see src/TickMic.types.ts.
struct TickMicStartOptions: Record {
  @Field var preferredSampleRate: Double?
  @Field var bufferSize: Double?
  @Field var useBottomMic: Bool = false
}

// MARK: - Exceptions
// The reason is the message JavaScript shows ("마이크를 시작하지 못했습니다: …"), so it is in Korean.

final class MicPermissionException: Exception {
  override var reason: String {
    "마이크 권한이 없습니다. 설정 앱 > Tickly에서 마이크 접근을 허용해 주세요."
  }
}

final class MicSessionException: Exception {
  override var reason: String {
    "오디오 세션을 켜지 못했습니다. 통화 중이거나 다른 앱이 마이크를 쓰고 있지 않은지 확인해 주세요."
  }
}

final class MicUnavailableException: Exception {
  override var reason: String {
    "사용할 수 있는 마이크 입력이 없습니다."
  }
}

final class MicEngineException: Exception {
  override var reason: String {
    "오디오 엔진을 시작하지 못했습니다. 잠시 후 다시 시도해 주세요."
  }
}
