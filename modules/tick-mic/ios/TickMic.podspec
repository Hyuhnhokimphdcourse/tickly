Pod::Spec.new do |s|
  s.name           = 'TickMic'
  s.version        = '1.0.0'
  s.summary        = 'Microphone capture in measurement mode for the Tickly timegrapher'
  s.description    = 'AVAudioEngine microphone capture (AVAudioSession .record / .measurement, no AGC or voice processing) that streams mono Float32 PCM to JavaScript.'
  s.author         = 'Tickly'
  s.homepage       = 'https://github.com/Hyuhnhokimphdcourse/tickly'
  s.license        = 'MIT'
  # Same minimum as ExpoModulesCore in this SDK (expo-modules-core/ExpoModulesCore.podspec).
  s.platforms      = {
    :ios => '16.4'
  }
  s.swift_version  = '5.9'
  s.source         = { git: 'https://github.com/Hyuhnhokimphdcourse/tickly.git' }
  s.static_framework = true

  s.dependency 'ExpoModulesCore'
  s.frameworks = 'AVFoundation'

  # Swift/Objective-C compatibility
  s.pod_target_xcconfig = {
    'DEFINES_MODULE' => 'YES',
    'SWIFT_COMPILATION_MODE' => 'wholemodule'
  }

  s.source_files = '**/*.{h,m,swift}'
end
