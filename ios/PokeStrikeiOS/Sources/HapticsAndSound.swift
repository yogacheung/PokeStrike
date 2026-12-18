import AVFoundation
import UIKit

@MainActor
final class HapticsAndSound {
    static let shared = HapticsAndSound()

    var muted: Bool = false
    var hapticsEnabled: Bool = true

    private let lightImpact = UIImpactFeedbackGenerator(style: .light)
    private let mediumImpact = UIImpactFeedbackGenerator(style: .medium)
    private let heavyImpact = UIImpactFeedbackGenerator(style: .heavy)
    private let notifFeedback = UINotificationFeedbackGenerator()

    private var engine: AVAudioEngine?
    private var playerNode: AVAudioPlayerNode?
    private var format: AVAudioFormat?
    private var lastShootTime: TimeInterval = 0

    private init() {
        lightImpact.prepare()
        mediumImpact.prepare()
        heavyImpact.prepare()
        setupAudio()
    }

    private func setupAudio() {
        let eng = AVAudioEngine()
        let node = AVAudioPlayerNode()
        let fmt = AVAudioFormat(standardFormatWithSampleRate: 44100, channels: 1)
        guard let fmt else { return }
        eng.attach(node)
        eng.connect(node, to: eng.mainMixerNode, format: fmt)
        eng.mainMixerNode.outputVolume = 0.25
        do {
            try AVAudioSession.sharedInstance().setCategory(.ambient, mode: .default)
            try AVAudioSession.sharedInstance().setActive(true)
            try eng.start()
            node.play()
            self.engine = eng
            self.playerNode = node
            self.format = fmt
        } catch {
            // Gracefully ignore audio unavailability in headless/muted environments
        }
    }

    private func playTone(startFreq: Double, endFreq: Double, duration: Double, gain: Float = 0.22) {
        guard !muted, let node = playerNode, let fmt = format else { return }
        let sampleRate = fmt.sampleRate
        let frameCount = AVAudioFrameCount(max(1, Int(sampleRate * duration)))
        guard let buffer = AVAudioPCMBuffer(pcmFormat: fmt, frameCapacity: frameCount) else { return }
        buffer.frameLength = frameCount
        guard let channel = buffer.floatChannelData?[0] else { return }

        var phase = 0.0
        for i in 0..<Int(frameCount) {
            let t = Double(i) / Double(frameCount)
            let freq = startFreq + (endFreq - startFreq) * t
            phase += 2.0 * Double.pi * freq / sampleRate
            let env = Float(1.0 - t)
            channel[i] = Float(sin(phase)) * gain * env
        }
        node.scheduleBuffer(buffer, completionHandler: nil)
    }

    func playShoot(type: String) {
        let now = CACurrentMediaTime()
        guard now - lastShootTime > 0.065 else { return }
        lastShootTime = now
        switch type {
        case "electric": playTone(startFreq: 860, endFreq: 320, duration: 0.06, gain: 0.14)
        case "fire":     playTone(startFreq: 340, endFreq: 130, duration: 0.08, gain: 0.18)
        case "water":    playTone(startFreq: 520, endFreq: 210, duration: 0.075, gain: 0.16)
        case "grass":    playTone(startFreq: 660, endFreq: 420, duration: 0.06, gain: 0.14)
        case "ghost":    playTone(startFreq: 420, endFreq: 680, duration: 0.075, gain: 0.15)
        default:         playTone(startFreq: 500, endFreq: 260, duration: 0.06, gain: 0.14)
        }
    }

    func playHit(superEffective: Bool) {
        if superEffective {
            playTone(startFreq: 740, endFreq: 1260, duration: 0.08, gain: 0.2)
            if hapticsEnabled { lightImpact.impactOccurred(intensity: 0.7) }
        } else {
            playTone(startFreq: 260, endFreq: 140, duration: 0.045, gain: 0.1)
        }
    }

    func playDash() {
        playTone(startFreq: 260, endFreq: 680, duration: 0.1, gain: 0.18)
        if hapticsEnabled { mediumImpact.impactOccurred() }
    }

    func playSkill() {
        playTone(startFreq: 220, endFreq: 880, duration: 0.26, gain: 0.28)
        if hapticsEnabled { heavyImpact.impactOccurred() }
    }

    func playHurt() {
        playTone(startFreq: 170, endFreq: 60, duration: 0.16, gain: 0.28)
        if hapticsEnabled { notifFeedback.notificationOccurred(.error) }
    }

    func playPickup() {
        playTone(startFreq: 620, endFreq: 960, duration: 0.09, gain: 0.18)
        if hapticsEnabled { lightImpact.impactOccurred() }
    }

    func playWaveClear() {
        playTone(startFreq: 523, endFreq: 1046, duration: 0.24, gain: 0.22)
        if hapticsEnabled { notifFeedback.notificationOccurred(.success) }
    }

    func playGiftFanfare() {
        // Festive Jingle Bells chime melody
        let melody: [(Double, Double)] = [
            (659.25, 0.00), (659.25, 0.16), (659.25, 0.32),
            (659.25, 0.56), (659.25, 0.72), (659.25, 0.88),
            (659.25, 1.12), (783.99, 1.28), (523.25, 1.44), (587.33, 1.62), (659.25, 1.80),
        ]
        for (freq, delay) in melody {
            DispatchQueue.main.asyncAfter(deadline: .now() + delay) { [weak self] in
                self?.playTone(startFreq: freq, endFreq: freq, duration: 0.16, gain: 0.22)
            }
        }
        if hapticsEnabled { notifFeedback.notificationOccurred(.success) }
    }
}
