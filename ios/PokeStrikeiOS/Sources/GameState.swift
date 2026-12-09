import SwiftUI

enum GameScreen {
    case menu
    case playing
    case paused
    case upgrade
    case gameover
    case victory
}

struct BossHudInfo {
    let name: String
    let title: String
    let hp: Int
    let maxHp: Int
    let color: Color
}

@MainActor
final class GameState: ObservableObject {
    @Published var screen: GameScreen = .menu
    @Published var selectedHeroId: Int = 25

    // Active HUD state
    @Published var hp: Int = 115
    @Published var maxHp: Int = 115
    @Published var skillCharge: Int = 25
    @Published var dashRatio: Double = 1.0
    @Published var wave: Int = 1
    @Published var maxWaves: Int = 9
    @Published var remaining: Int = 12
    @Published var score: Int = 0
    @Published var kills: Int = 0
    @Published var combo: Int = 0
    @Published var boss: BossHudInfo? = nil

    // Transient wave banner
    @Published var bannerTop: String = ""
    @Published var bannerSub: String = ""
    @Published var bannerColor: Color = .cyan
    @Published var showBanner: Bool = false

    // Upgrade draft
    @Published var upgradeChoices: [PokeUpgrade] = []

    // Settings
    @Published var screenShake: Bool = true
    @Published var hapticsEnabled: Bool = true {
        didSet { HapticsAndSound.shared.hapticsEnabled = hapticsEnabled }
    }
    @Published var muted: Bool = false {
        didSet { HapticsAndSound.shared.muted = muted }
    }

    // Callbacks wired by ArenaScene
    var onStartRun: ((Int) -> Void)?
    var onDash: (() -> Void)?
    var onSkill: (() -> Void)?
    var onApplyUpgrade: ((String) -> Void)?
    var onSetPaused: ((Bool) -> Void)?
    var onContinueEndless: (() -> Void)?
    var onQuitToMenu: (() -> Void)?

    private var bannerTask: Task<Void, Never>?

    var activeHero: PokemonEntry? {
        PokemonRoster.shared.byId[selectedHeroId]
    }

    var activeKit: HeroKit {
        HeroKit.all[selectedHeroId] ?? HeroKit.all[25]!
    }

    func presentBanner(top: String, sub: String, color: Color) {
        bannerTask?.cancel()
        bannerTop = top
        bannerSub = sub
        bannerColor = color
        showBanner = true
        bannerTask = Task {
            try? await Task.sleep(nanoseconds: 2_200_000_000)
            if !Task.isCancelled {
                showBanner = false
            }
        }
    }

    func hideBanner() {
        bannerTask?.cancel()
        showBanner = false
    }
}
