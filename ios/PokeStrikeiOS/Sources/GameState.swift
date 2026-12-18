import SwiftUI

enum GameScreen {
    case menu
    case playing
    case paused
    case upgrade
    case learnSkill2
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

struct PartyHudMember: Identifiable {
    let id: Int
    let name: String
    let hp: Int
    let maxHp: Int
    let color: Color
    let active: Bool
}

@MainActor
final class GameState: ObservableObject {
    @Published var screen: GameScreen = .menu
    @Published var selectedHeroId: Int = 25

    // Persistent PokePoints, Unlocks & Christmas Receiver Name
    @Published var pokePoints: Int = 0
    @Published var unlockedIds: Set<Int> = Set(PokemonRoster.starterIds)
    @Published var receiverName: String = "Friend"

    // Active HUD state
    @Published var activeHeroId: Int = 25
    @Published var hp: Int = 115
    @Published var maxHp: Int = 115
    @Published var skillCharge: Int = 25
    @Published var secondSkill: SecondSkill? = nil
    @Published var secondSkillCharge: Int = 0
    @Published var dashRatio: Double = 1.0
    @Published var wave: Int = 1
    @Published var maxWaves: Int = 19
    @Published var remaining: Int = 11
    @Published var score: Int = 0
    @Published var kills: Int = 0
    @Published var combo: Int = 0
    @Published var boss: BossHudInfo? = nil
    @Published var party: [PartyHudMember] = []

    // Level 10+ Ally Summon HUD state
    @Published var allyUnlocked: Bool = false
    @Published var allyActiveRemaining: Int = 0
    @Published var allyCooldown: Int = 0
    @Published var allyReady: Bool = false

    // Transient wave banner
    @Published var bannerTop: String = ""
    @Published var bannerSub: String = ""
    @Published var bannerColor: Color = .cyan
    @Published var showBanner: Bool = false

    // Upgrade & Skill 2 draft
    @Published var upgradeChoices: [PokeUpgrade] = []
    @Published var secondSkillChoices: [SecondSkill] = []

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
    var onSkill2: (() -> Void)?
    var onSwitchPokemon: ((Int?) -> Void)?
    var onSummonAlly: (() -> Void)?
    var onApplyUpgrade: ((String) -> Void)?
    var onLearnSecondSkill: ((String) -> Void)?
    var onSetPaused: ((Bool) -> Void)?
    var onContinueEndless: (() -> Void)?
    var onQuitToMenu: (() -> Void)?

    private var bannerTask: Task<Void, Never>?
    private let pointsKey = "pokestrike_ios_points_v1"
    private let unlockedKey = "pokestrike_ios_unlocked_v1"
    private let receiverKey = "pokestrike_ios_receiver_v1"

    init() {
        loadProgress()
    }

    func loadProgress() {
        let ud = UserDefaults.standard
        pokePoints = max(0, ud.integer(forKey: pointsKey))
        if let saved = ud.array(forKey: unlockedKey) as? [Int] {
            unlockedIds = Set(saved).union(PokemonRoster.starterIds)
        }
        if let rec = ud.string(forKey: receiverKey), !rec.trimmingCharacters(in: .whitespaces).isEmpty {
            receiverName = rec
        }
    }

    func saveProgress() {
        let ud = UserDefaults.standard
        ud.set(pokePoints, forKey: pointsKey)
        ud.set(Array(unlockedIds), forKey: unlockedKey)
        ud.set(receiverName, forKey: receiverKey)
    }

    func addPoints(_ delta: Int) {
        guard delta > 0 else { return }
        pokePoints += delta
        saveProgress()
    }

    func unlockPokemon(_ entry: PokemonEntry) -> Bool {
        let cost = entry.unlockCost
        guard !unlockedIds.contains(entry.id), pokePoints >= cost else { return false }
        pokePoints -= cost
        unlockedIds.insert(entry.id)
        selectedHeroId = entry.id
        saveProgress()
        HapticsAndSound.shared.playWaveClear()
        return true
    }

    var activeHero: PokemonEntry? {
        PokemonRoster.shared.byId[screen == .menu ? selectedHeroId : activeHeroId]
    }

    var activeKit: HeroKit {
        HeroKit.forPokemon(activeHero)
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
