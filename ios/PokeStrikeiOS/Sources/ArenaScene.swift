import SpriteKit
import SwiftUI

private struct EnemyConfig {
    let ai: String
    let speed: CGFloat
    let hp: Double
    let radius: CGFloat
    let score: Int
    let fireRate: Double
    let contactDmg: Double
}

private struct BossConfig {
    let id: Int
    let title: String
    let hp: Double
    let speed: CGFloat
    let radius: CGFloat
    let score: Int
    let color: UIColor
}

private final class EnemyEntity {
    let entry: PokemonEntry
    let node: SKNode
    let sprite: SKSpriteNode
    let hpBarBg: SKShapeNode?
    let hpBarFill: SKShapeNode?
    let isBoss: Bool
    let bossTitle: String
    let bossColor: UIColor
    let ai: String
    var hp: Double
    let maxHp: Double
    let speed: CGFloat
    let radius: CGFloat
    let score: Int
    let contactDmg: Double
    var fireTimer: Double
    let fireRate: Double
    var specialTimer: Double
    var paralyzeTimer: Double = 0
    var patternIndex: Int = 0
    var spiralAngle: CGFloat = 0

    init(entry: PokemonEntry, node: SKNode, sprite: SKSpriteNode, hpBarBg: SKShapeNode?, hpBarFill: SKShapeNode?,
         isBoss: Bool, bossTitle: String, bossColor: UIColor, ai: String, hp: Double, speed: CGFloat,
         radius: CGFloat, score: Int, contactDmg: Double, fireRate: Double) {
        self.entry = entry
        self.node = node
        self.sprite = sprite
        self.hpBarBg = hpBarBg
        self.hpBarFill = hpBarFill
        self.isBoss = isBoss
        self.bossTitle = bossTitle
        self.bossColor = bossColor
        self.ai = ai
        self.hp = hp
        self.maxHp = hp
        self.speed = speed
        self.radius = radius
        self.score = score
        self.contactDmg = contactDmg
        self.fireRate = fireRate
        self.fireTimer = fireRate > 0 ? 0.8 + Double.random(in: 0...fireRate) : 999
        self.specialTimer = 1.6 + Double.random(in: 0...1.5)
    }
}

private final class ProjectileEntity {
    let node: SKShapeNode
    var vx: CGFloat
    var vy: CGFloat
    let radius: CGFloat
    let type: String
    let damage: Double
    var pierce: Int
    let chain: Int
    let homing: CGFloat
    let knockback: CGFloat
    var life: Double
    let fromSkill: Bool
    var hitIds: Set<ObjectIdentifier> = []

    init(node: SKShapeNode, vx: CGFloat, vy: CGFloat, radius: CGFloat, type: String, damage: Double,
         pierce: Int, chain: Int, homing: CGFloat, knockback: CGFloat, life: Double, fromSkill: Bool) {
        self.node = node
        self.vx = vx
        self.vy = vy
        self.radius = radius
        self.type = type
        self.damage = damage
        self.pierce = pierce
        self.chain = chain
        self.homing = homing
        self.knockback = knockback
        self.life = life
        self.fromSkill = fromSkill
    }
}

private final class EnemyBulletEntity {
    let node: SKShapeNode
    let vx: CGFloat
    let vy: CGFloat
    let radius: CGFloat
    let damage: Double
    var life: Double

    init(node: SKShapeNode, vx: CGFloat, vy: CGFloat, radius: CGFloat, damage: Double, life: Double) {
        self.node = node
        self.vx = vx
        self.vy = vy
        self.radius = radius
        self.damage = damage
        self.life = life
    }
}

private final class PickupEntity {
    let node: SKNode
    let kind: String // heal | ult | candy
    var life: Double = 11.0
    init(node: SKNode, kind: String) {
        self.node = node
        self.kind = kind
    }
}

private final class SkillEffectEntity {
    let kind: String
    let node: SKNode
    var x: CGFloat
    var y: CGFloat
    var angle: CGFloat
    var life: Double
    let maxLife: Double
    var tickTimer: Double
    var strikesLeft: Int
    let damage: Double
    let detonateDamage: Double

    init(kind: String, node: SKNode, x: CGFloat = 0, y: CGFloat = 0, angle: CGFloat = 0,
         life: Double, tickTimer: Double = 0, strikesLeft: Int = 0, damage: Double = 0, detonateDamage: Double = 0) {
        self.kind = kind
        self.node = node
        self.x = x
        self.y = y
        self.angle = angle
        self.life = life
        self.maxLife = life
        self.tickTimer = tickTimer
        self.strikesLeft = strikesLeft
        self.damage = damage
        self.detonateDamage = detonateDamage
    }
}

@MainActor
final class ArenaScene: SKScene {
    weak var gameState: GameState?

    private var textures: [Int: SKTexture] = [:]
    private var loadingTextureIds: Set<Int> = []
    private let worldNode = SKNode()
    private let bgNode = SKNode()
    private let snowNode = SKNode()
    private let fxBackNode = SKNode()
    private let entityNode = SKNode()
    private let fxFrontNode = SKNode()
    private var snowflakes: [(node: SKShapeNode, vx: CGFloat, vy: CGFloat, phase: Double)] = []

    // Player state
    private var playerNode = SKNode()
    private var playerSprite = SKSpriteNode()
    private var readyAuraNode = SKNode()
    private var auraArcsNode = SKNode()
    private var auraMotesNode = SKNode()
    private var shieldNode: SKShapeNode?

    private var heroId: Int = 25
    private var heroEntry: PokemonEntry?
    private var kit: HeroKit = HeroKit.all[25]!
    private var party: [(id: Int, hp: Double, maxHp: Double, ult: Double)] = []
    private var activePartyIndex: Int = 0
    private var faintedHeroIds: Set<Int> = []
    private var secondSkill: SecondSkill? = nil
    private var secondSkillCharge: Double = 0
    private var allyNode: SKNode? = nil
    private var allyId: Int = 0
    private var allyLife: Double = 0
    private var allyMaxLife: Double = 12.0
    private var allyFireCooldown: Double = 0
    private var allyOrbitAngle: CGFloat = 0
    private var allyCooldown: Double = 0
    private var hp: Double = 115
    private var maxHp: Double = 115
    private var armor: Double = 0
    private var moveSpeed: CGFloat = 235
    private var fireCooldown: Double = 0
    private var fireRateMult: Double = 1.0
    private var damageBonus: Double = 0.0
    private var extraProjectiles: Int = 0
    private var bonusPierce: Int = 0
    private var projSpeedMult: CGFloat = 1.0
    private var dashCooldown: Double = 1.4
    private var dashTimer: Double = 0
    private var dashActive: Double = 0
    private var dashDir: CGVector = .zero
    private var invuln: Double = 0
    private var skillCharge: Double = 25
    private var skillChargeMult: Double = 1.0
    private var boostTimer: Double = 0

    // Wave & entities
    private var isRunning: Bool = false
    private var isPausedGame: Bool = false
    private var wave: Int = 1
    private var endless: Bool = false
    private var score: Int = 0
    private var kills: Int = 0
    private var combo: Int = 0
    private var comboTimer: Double = 0
    private var spawnQueue: [(id: Int, isBoss: Bool)] = []
    private var spawnTimer: Double = 0.6

    private var enemies: [EnemyEntity] = []
    private var projectiles: [ProjectileEntity] = []
    private var enemyBullets: [EnemyBulletEntity] = []
    private var pickups: [PickupEntity] = []
    private var skillEffects: [SkillEffectEntity] = []
    private var activeBoss: EnemyEntity?

    // Floating virtual joystick
    private var moveTouch: UITouch?
    private var joyOrigin: CGPoint = .zero
    private var joyVector: CGVector = .zero
    private let joyBaseNode = SKShapeNode(circleOfRadius: 46)
    private let joyKnobNode = SKShapeNode(circleOfRadius: 20)

    private var lastUpdateTime: TimeInterval = 0
    private var elapsed: Double = 0
    private var hudSyncTimer: Double = 0
    private var shakeTime: Double = 0
    private var shakeMag: CGFloat = 0

    private let enemyConfigs: [Int: EnemyConfig] = [
        41:  EnemyConfig(ai: "rusher",     speed: 112, hp: 32,  radius: 19, score: 60,  fireRate: 0,   contactDmg: 10),
        19:  EnemyConfig(ai: "rusher",     speed: 118, hp: 36,  radius: 19, score: 65,  fireRate: 0,   contactDmg: 11),
        92:  EnemyConfig(ai: "teleporter", speed: 82,  hp: 42,  radius: 21, score: 85,  fireRate: 2.6, contactDmg: 12),
        81:  EnemyConfig(ai: "shooter",    speed: 78,  hp: 52,  radius: 21, score: 95,  fireRate: 2.2, contactDmg: 12),
        37:  EnemyConfig(ai: "shooter",    speed: 86,  hp: 50,  radius: 21, score: 95,  fireRate: 2.2, contactDmg: 12),
        60:  EnemyConfig(ai: "shooter",    speed: 86,  hp: 48,  radius: 20, score: 90,  fireRate: 2.1, contactDmg: 11),
        1:   EnemyConfig(ai: "shooter",    speed: 75,  hp: 58,  radius: 22, score: 100, fireRate: 2.3, contactDmg: 13),
        63:  EnemyConfig(ai: "teleporter", speed: 78,  hp: 54,  radius: 21, score: 115, fireRate: 2.3, contactDmg: 13),
        74:  EnemyConfig(ai: "rusher",     speed: 82,  hp: 90,  radius: 24, score: 130, fireRate: 0,   contactDmg: 16),
        67:  EnemyConfig(ai: "rusher",     speed: 96,  hp: 110, radius: 26, score: 150, fireRate: 0,   contactDmg: 17),
        93:  EnemyConfig(ai: "teleporter", speed: 92,  hp: 86,  radius: 24, score: 155, fireRate: 2.0, contactDmg: 15),
        123: EnemyConfig(ai: "rusher",     speed: 124, hp: 100, radius: 25, score: 170, fireRate: 0,   contactDmg: 17),
    ]

    private let bossConfigs: [Int: BossConfig] = [
        3:  BossConfig(id: 130, title: "RAGING SEA SERPENT",   hp: 950,  speed: 88, radius: 44, score: 1500, color: PokeTypes.uiColor(for: "water")),
        6:  BossConfig(id: 149, title: "SKY STORM JUGGERNAUT", hp: 1500, speed: 96, radius: 46, score: 2500, color: PokeTypes.uiColor(for: "fire")),
        9:  BossConfig(id: 150, title: "PSYCHIC SINGULARITY",  hp: 2200, speed: 92, radius: 48, score: 4000, color: PokeTypes.uiColor(for: "psychic")),
        12: BossConfig(id: 248, title: "SANDSTORM TITAN",      hp: 2900, speed: 90, radius: 48, score: 5200, color: PokeTypes.uiColor(for: "rock")),
        15: BossConfig(id: 384, title: "SKY HIGH EMPEROR",     hp: 3600, speed: 102, radius: 50, score: 6800, color: PokeTypes.uiColor(for: "grass")),
        18: BossConfig(id: 487, title: "DISTORTION SOVEREIGN", hp: 4300, speed: 98, radius: 50, score: 8500, color: PokeTypes.uiColor(for: "ghost")),
        19: BossConfig(id: 493, title: "ALPHA CREATOR",        hp: 5200, speed: 100, radius: 52, score: 12000, color: PokeTypes.uiColor(for: "electric")),
    ]

    private let waveSpawns: [Int: [Int]] = [
        1:  [41, 19, 92],
        2:  [41, 19, 81, 37, 60],
        3:  [60, 41, 81],
        4:  [37, 60, 1, 63, 74],
        5:  [81, 1, 63, 74, 67, 93],
        6:  [41, 123, 63],
        7:  [74, 67, 93, 123, 63],
        8:  [67, 93, 123, 81, 37, 63],
        9:  [93, 63, 123],
        10: [212, 197, 229, 214, 196],
        11: [282, 306, 330, 359, 257],
        12: [212, 229, 306],
        13: [448, 445, 461, 475, 405],
        14: [571, 609, 612, 635, 530],
        15: [330, 445, 635],
        16: [658, 681, 700, 715, 778],
        17: [887, 823, 849, 937, 959],
        18: [609, 778, 887],
        19: [448, 658, 887, 937],
    ]

    override func didMove(to view: SKView) {
        backgroundColor = UIColor(red: 0.03, green: 0.08, blue: 0.12, alpha: 1)
        scaleMode = .resizeFill
        view.isMultipleTouchEnabled = true

        addChild(worldNode)
        worldNode.addChild(bgNode)
        worldNode.addChild(fxBackNode)
        worldNode.addChild(entityNode)
        worldNode.addChild(fxFrontNode)
        snowNode.zPosition = 40
        addChild(snowNode)

        preloadTextures()
        setupJoystickNodes()
        drawArenaBackground()
        setupSnow()
        wireCallbacks()
    }

    override func didChangeSize(_ oldSize: CGSize) {
        super.didChangeSize(oldSize)
        drawArenaBackground()
        if snowflakes.isEmpty { setupSnow() }
    }

    private func preloadTextures() {
        for p in PokemonRoster.shared.starters {
            if let img = p.artworkUIImage {
                textures[p.id] = SKTexture(image: img)
            }
        }
        for id in [41, 19, 92, 81, 37, 60, 1, 63, 74, 67, 93, 123, 130, 149, 150] {
            if let img = PokemonRoster.shared.byId[id]?.artworkUIImage {
                textures[id] = SKTexture(image: img)
            }
        }
    }

    private func loadTextureAsync(for id: Int, into sprite: SKSpriteNode) {
        if let tex = textures[id] {
            sprite.texture = tex
            return
        }
        if let img = PokemonRoster.shared.byId[id]?.artworkUIImage {
            let tex = SKTexture(image: img)
            textures[id] = tex
            sprite.texture = tex
            return
        }
        guard !loadingTextureIds.contains(id), let url = PokemonRoster.shared.byId[id]?.artworkURL else { return }
        loadingTextureIds.insert(id)
        Task {
            if let (data, _) = try? await URLSession.shared.data(from: url),
               let img = UIImage(data: data) {
                let tex = SKTexture(image: img)
                self.textures[id] = tex
                sprite.texture = tex
            }
            self.loadingTextureIds.remove(id)
        }
    }

    private func wireCallbacks() {
        gameState?.onStartRun = { [weak self] id in self?.startRun(heroId: id) }
        gameState?.onDash = { [weak self] in self?.triggerDash() }
        gameState?.onSkill = { [weak self] in self?.triggerSpecialSkill() }
        gameState?.onSkill2 = { [weak self] in self?.triggerSecondSkill() }
        gameState?.onSwitchPokemon = { [weak self] idx in self?.switchPokemon(to: idx) }
        gameState?.onSummonAlly = { [weak self] in self?.triggerSummonAlly() }
        gameState?.onApplyUpgrade = { [weak self] upId in self?.applyUpgrade(id: upId) }
        gameState?.onLearnSecondSkill = { [weak self] skId in self?.learnSecondSkill(id: skId) }
        gameState?.onSetPaused = { [weak self] paused in self?.setPaused(paused) }
        gameState?.onContinueEndless = { [weak self] in self?.continueEndless() }
        gameState?.onQuitToMenu = { [weak self] in self?.quitToMenu() }
    }

    private func setupSnow() {
        snowNode.removeAllChildren()
        snowflakes.removeAll()
        guard size.width > 10, size.height > 10 else { return }
        for _ in 0..<46 {
            let r = CGFloat.random(in: 1.4...3.0)
            let dot = SKShapeNode(circleOfRadius: r)
            dot.fillColor = UIColor(red: 0.94, green: 0.98, blue: 1, alpha: CGFloat.random(in: 0.35...0.85))
            dot.strokeColor = .clear
            dot.position = CGPoint(x: CGFloat.random(in: 0...size.width), y: CGFloat.random(in: 0...size.height))
            snowNode.addChild(dot)
            snowflakes.append((dot, CGFloat.random(in: -10...14), CGFloat.random(in: -52 ... -24), Double.random(in: 0...6.28)))
        }
    }

    private func makeSantaHatNode(yOffset: CGFloat) -> SKNode {
        let hat = SKNode()
        hat.position = CGPoint(x: 0, y: yOffset)
        hat.zPosition = 5
        let bodyPath = CGMutablePath()
        bodyPath.move(to: CGPoint(x: -11, y: 0))
        bodyPath.addQuadCurve(to: CGPoint(x: 12, y: 8), control: CGPoint(x: -2, y: 16))
        bodyPath.addLine(to: CGPoint(x: 9, y: 0))
        bodyPath.closeSubpath()
        let body = SKShapeNode(path: bodyPath)
        body.fillColor = UIColor(red: 0.86, green: 0.15, blue: 0.15, alpha: 1)
        body.strokeColor = UIColor(red: 0.50, green: 0.11, blue: 0.11, alpha: 1)
        body.lineWidth = 1.2
        hat.addChild(body)

        let brim = SKShapeNode(rectOf: CGSize(width: 24, height: 5), cornerRadius: 2.5)
        brim.position = CGPoint(x: -1, y: 0)
        brim.fillColor = .white
        brim.strokeColor = .clear
        hat.addChild(brim)

        let pom = SKShapeNode(circleOfRadius: 3.8)
        pom.position = CGPoint(x: 13, y: 7)
        pom.fillColor = .white
        pom.strokeColor = .clear
        hat.addChild(pom)
        return hat
    }

    private func makeChristmasTreeNode(at pos: CGPoint, scale: CGFloat) -> SKNode {
        let tree = SKNode()
        tree.position = pos
        tree.setScale(scale)
        let mound = SKShapeNode(ellipseOf: CGSize(width: 68, height: 18))
        mound.position = CGPoint(x: 0, y: -28)
        mound.fillColor = UIColor(red: 0.88, green: 0.95, blue: 1, alpha: 0.14)
        mound.strokeColor = .clear
        tree.addChild(mound)

        let trunk = SKShapeNode(rectOf: CGSize(width: 10, height: 14))
        trunk.position = CGPoint(x: 0, y: -20)
        trunk.fillColor = UIColor(red: 0.36, green: 0.23, blue: 0.13, alpha: 1)
        trunk.strokeColor = .clear
        tree.addChild(trunk)

        let tiers: [(CGFloat, CGFloat, CGFloat)] = [(36, 8, 18), (22, -6, 26), (6, -18, 34)]
        for (yTop, yBot, w) in tiers {
            let p = CGMutablePath()
            p.move(to: CGPoint(x: 0, y: yTop))
            p.addLine(to: CGPoint(x: -w, y: yBot))
            p.addLine(to: CGPoint(x: w, y: yBot))
            p.closeSubpath()
            let t = SKShapeNode(path: p)
            t.fillColor = UIColor(red: 0.08, green: 0.33, blue: 0.18, alpha: 0.92)
            t.strokeColor = UIColor(red: 0.88, green: 0.95, blue: 1, alpha: 0.25)
            t.lineWidth = 1.2
            tree.addChild(t)
        }

        let star = SKShapeNode(circleOfRadius: 4.5)
        star.position = CGPoint(x: 0, y: 39)
        star.fillColor = UIColor(red: 0.99, green: 0.88, blue: 0.28, alpha: 1)
        star.strokeColor = .clear
        star.glowWidth = 5
        tree.addChild(star)

        let bulbs: [(CGFloat, CGFloat, UIColor)] = [(-8, 14, .systemRed), (8, 10, .systemYellow), (-14, -2, .cyan), (4, -4, .systemRed), (16, -12, .systemYellow), (-18, -13, .systemGreen)]
        for (bx, by, col) in bulbs {
            let b = SKShapeNode(circleOfRadius: 2.5)
            b.position = CGPoint(x: bx, y: by)
            b.fillColor = col
            b.strokeColor = .clear
            tree.addChild(b)
        }
        return tree
    }

    private func setupJoystickNodes() {
        joyBaseNode.fillColor = UIColor(white: 1, alpha: 0.07)
        joyBaseNode.strokeColor = UIColor(red: 0.22, green: 0.74, blue: 0.97, alpha: 0.45)
        joyBaseNode.lineWidth = 2
        joyBaseNode.zPosition = 50
        joyBaseNode.isHidden = true
        addChild(joyBaseNode)

        joyKnobNode.fillColor = UIColor(red: 0.22, green: 0.74, blue: 0.97, alpha: 0.75)
        joyKnobNode.strokeColor = .white
        joyKnobNode.lineWidth = 1.5
        joyKnobNode.zPosition = 51
        joyKnobNode.isHidden = true
        addChild(joyKnobNode)
    }

    private func drawArenaBackground() {
        bgNode.removeAllChildren()
        guard size.width > 10, size.height > 10 else { return }

        // Soft Aurora Borealis winter band near top
        let aurora = SKShapeNode(rectOf: CGSize(width: size.width, height: 90))
        aurora.position = CGPoint(x: size.width / 2, y: size.height * 0.78)
        aurora.fillColor = UIColor(red: 0.13, green: 0.77, blue: 0.37, alpha: 0.07)
        aurora.strokeColor = .clear
        bgNode.addChild(aurora)

        // Subtle frosty grid
        let gridPath = CGMutablePath()
        let step: CGFloat = 48
        var x: CGFloat = 0
        while x <= size.width {
            gridPath.move(to: CGPoint(x: x, y: 0))
            gridPath.addLine(to: CGPoint(x: x, y: size.height))
            x += step
        }
        var y: CGFloat = 0
        while y <= size.height {
            gridPath.move(to: CGPoint(x: 0, y: y))
            gridPath.addLine(to: CGPoint(x: size.width, y: y))
            y += step
        }
        let grid = SKShapeNode(path: gridPath)
        grid.strokeColor = UIColor(red: 0.73, green: 0.90, blue: 0.99, alpha: 0.06)
        grid.lineWidth = 1
        bgNode.addChild(grid)

        // 4 decorated corner Christmas trees
        bgNode.addChild(makeChristmasTreeNode(at: CGPoint(x: 42, y: size.height - 145), scale: 0.72))
        bgNode.addChild(makeChristmasTreeNode(at: CGPoint(x: size.width - 42, y: size.height - 145), scale: 0.72))
        bgNode.addChild(makeChristmasTreeNode(at: CGPoint(x: 44, y: 120), scale: 0.78))
        bgNode.addChild(makeChristmasTreeNode(at: CGPoint(x: size.width - 44, y: 120), scale: 0.78))

        // Festive Pokéball Christmas Wreath center-court emblem
        let cx = size.width / 2
        let cy = size.height / 2
        let r = min(size.width, size.height) * 0.28

        let wreath = SKShapeNode(circleOfRadius: r)
        wreath.position = CGPoint(x: cx, y: cy)
        wreath.strokeColor = UIColor(red: 0.09, green: 0.64, blue: 0.29, alpha: 0.28)
        wreath.lineWidth = 11
        bgNode.addChild(wreath)

        let outer = SKShapeNode(circleOfRadius: r)
        outer.position = CGPoint(x: cx, y: cy)
        outer.strokeColor = UIColor(red: 0.98, green: 0.75, blue: 0.14, alpha: 0.35)
        outer.lineWidth = 2.5
        bgNode.addChild(outer)

        let ornColors: [UIColor] = [.systemRed, .systemYellow, .cyan, .systemGreen]
        for i in 0..<12 {
            let ang = CGFloat(i) * (.pi * 2 / 12)
            let orn = SKShapeNode(circleOfRadius: 3.5)
            orn.position = CGPoint(x: cx + cos(ang) * r, y: cy + sin(ang) * r)
            orn.fillColor = ornColors[i % ornColors.count].withAlphaComponent(0.85)
            orn.strokeColor = .clear
            bgNode.addChild(orn)
        }

        // Crimson ribbon bow at top of center wreath
        let bowL = SKShapeNode(ellipseOf: CGSize(width: 18, height: 10))
        bowL.position = CGPoint(x: cx - 9, y: cy + r)
        bowL.zRotation = 0.3
        bowL.fillColor = UIColor(red: 0.86, green: 0.15, blue: 0.15, alpha: 0.85)
        bowL.strokeColor = .clear
        bgNode.addChild(bowL)
        let bowR = SKShapeNode(ellipseOf: CGSize(width: 18, height: 10))
        bowR.position = CGPoint(x: cx + 9, y: cy + r)
        bowR.zRotation = -0.3
        bowR.fillColor = UIColor(red: 0.86, green: 0.15, blue: 0.15, alpha: 0.85)
        bowR.strokeColor = .clear
        bgNode.addChild(bowR)
        let bowKnot = SKShapeNode(circleOfRadius: 4.5)
        bowKnot.position = CGPoint(x: cx, y: cy + r)
        bowKnot.fillColor = UIColor(red: 0.99, green: 0.88, blue: 0.28, alpha: 1)
        bowKnot.strokeColor = .clear
        bgNode.addChild(bowKnot)

        let strokeCol = UIColor(red: 0.97, green: 0.98, blue: 0.99, alpha: 0.16)
        let bandPath = CGMutablePath()
        bandPath.move(to: CGPoint(x: cx - r, y: cy))
        bandPath.addLine(to: CGPoint(x: cx - r * 0.28, y: cy))
        bandPath.move(to: CGPoint(x: cx + r * 0.28, y: cy))
        bandPath.addLine(to: CGPoint(x: cx + r, y: cy))
        let band = SKShapeNode(path: bandPath)
        band.strokeColor = strokeCol
        band.lineWidth = 2.5
        bgNode.addChild(band)

        let inner = SKShapeNode(circleOfRadius: r * 0.28)
        inner.position = CGPoint(x: cx, y: cy)
        inner.strokeColor = strokeCol
        inner.lineWidth = 2.5
        bgNode.addChild(inner)

        let core = SKShapeNode(circleOfRadius: r * 0.12)
        core.position = CGPoint(x: cx, y: cy)
        core.strokeColor = strokeCol
        core.lineWidth = 2
        bgNode.addChild(core)
    }

    // MARK: - Run Lifecycle

    func startRun(heroId: Int) {
        clearWorld()
        self.heroId = heroId
        self.heroEntry = PokemonRoster.shared.byId[heroId]
        self.kit = HeroKit.forPokemon(self.heroEntry)

        party = [(id: heroId, hp: kit.maxHp, maxHp: kit.maxHp, ult: 25)]
        activePartyIndex = 0
        faintedHeroIds.removeAll()
        secondSkill = nil
        secondSkillCharge = 0
        allyNode?.removeFromParent()
        allyNode = nil
        allyLife = 0
        allyCooldown = 0

        hp = kit.maxHp
        maxHp = kit.maxHp
        armor = 0
        moveSpeed = kit.moveSpeed
        fireCooldown = 0
        fireRateMult = 1.0
        damageBonus = 0.0
        extraProjectiles = 0
        bonusPierce = 0
        projSpeedMult = 1.0
        dashCooldown = kit.dashCooldown
        dashTimer = 0
        dashActive = 0
        invuln = 0.6
        skillCharge = 25
        skillChargeMult = 1.0
        boostTimer = 0

        wave = 1
        endless = false
        score = 0
        kills = 0
        combo = 0
        comboTimer = 0
        activeBoss = nil
        isPausedGame = false
        isRunning = true

        buildPlayerNode()
        startWave(1)
        syncHud()
        gameState?.screen = .playing
    }

    private func clearWorld() {
        entityNode.removeAllChildren()
        fxBackNode.removeAllChildren()
        fxFrontNode.removeAllChildren()
        enemies.removeAll()
        projectiles.removeAll()
        enemyBullets.removeAll()
        pickups.removeAll()
        skillEffects.removeAll()
        spawnQueue.removeAll()
        activeBoss = nil
        moveTouch = nil
        joyVector = .zero
        joyBaseNode.isHidden = true
        joyKnobNode.isHidden = true
    }

    func quitToMenu() {
        isRunning = false
        isPausedGame = false
        clearWorld()
        gameState?.hideBanner()
        gameState?.boss = nil
        gameState?.screen = .menu
    }

    func setPaused(_ paused: Bool) {
        isPausedGame = paused
        if paused {
            moveTouch = nil
            joyVector = .zero
            joyBaseNode.isHidden = true
            joyKnobNode.isHidden = true
            gameState?.screen = .paused
        } else {
            lastUpdateTime = 0
            gameState?.screen = .playing
        }
    }

    func continueEndless() {
        endless = true
        hp = min(maxHp, hp + 35)
        isPausedGame = false
        isRunning = true
        lastUpdateTime = 0
        startWave(wave + 1)
        gameState?.screen = .playing
    }

    func applyUpgrade(id: String) {
        switch id {
        case "choice-specs": damageBonus += 0.28
        case "quick-claw":   fireRateMult *= 1.22
        case "scope-lens":   extraProjectiles += 1
        case "choice-scarf": moveSpeed *= 1.14; dashCooldown *= 0.82
        case "leftovers":    maxHp += 30; hp = min(maxHp, hp + 45)
        case "assault-vest": armor = min(0.55, armor + 0.15); hp = min(maxHp, hp + 25)
        case "power-herb":   skillChargeMult *= 1.4; skillCharge = min(100, skillCharge + 30)
        case "razor-fang":   bonusPierce += 1; projSpeedMult *= 1.2
        default: break
        }
        HapticsAndSound.shared.playPickup()
        isPausedGame = false
        lastUpdateTime = 0
        startWave(wave + 1)
        gameState?.screen = .playing
    }

    private func buildPlayerNode() {
        playerNode = SKNode()
        playerNode.position = CGPoint(x: size.width / 2, y: size.height * 0.42)
        playerNode.zPosition = 10

        let accent = PokeTypes.uiColor(for: kit.attackType)

        // Shadow & elemental ground ring
        let shadow = SKShapeNode(ellipseOf: CGSize(width: 44, height: 16))
        shadow.position = CGPoint(x: 0, y: -22)
        shadow.fillColor = UIColor(white: 0, alpha: 0.42)
        shadow.strokeColor = accent.withAlphaComponent(0.65)
        shadow.lineWidth = 1.8
        playerNode.addChild(shadow)

        // Artisan Layered Ready Aura (no crude dashed circles!)
        readyAuraNode = SKNode()
        readyAuraNode.zPosition = -1
        readyAuraNode.isHidden = true

        let glowCircle = SKShapeNode(circleOfRadius: 42)
        glowCircle.fillColor = accent.withAlphaComponent(0.18)
        glowCircle.strokeColor = UIColor(red: 0.99, green: 0.94, blue: 0.54, alpha: 0.35)
        glowCircle.lineWidth = 1.2
        glowCircle.glowWidth = 8
        readyAuraNode.addChild(glowCircle)

        auraArcsNode = SKNode()
        for i in 0..<2 {
            let start = CGFloat(i) * .pi
            let arcPath = UIBezierPath(arcCenter: .zero, radius: 39, startAngle: start, endAngle: start + .pi * 0.52, clockwise: true)
            let arc = SKShapeNode(path: arcPath.cgPath)
            arc.strokeColor = accent
            arc.lineWidth = 3.0
            arc.lineCap = .round
            arc.glowWidth = 5
            auraArcsNode.addChild(arc)

            let tipX = cos(start + .pi * 0.52) * 39
            let tipY = sin(start + .pi * 0.52) * 39
            let tip = SKShapeNode(circleOfRadius: 3)
            tip.position = CGPoint(x: tipX, y: tipY)
            tip.fillColor = .white
            tip.strokeColor = .clear
            auraArcsNode.addChild(tip)
        }
        readyAuraNode.addChild(auraArcsNode)

        auraMotesNode = SKNode()
        for m in 0..<3 {
            let ang = CGFloat(m) * (.pi * 2 / 3)
            let mote = SKShapeNode(circleOfRadius: 3.2)
            mote.position = CGPoint(x: cos(ang) * 44, y: sin(ang) * 44)
            mote.fillColor = UIColor(red: 1, green: 0.96, blue: 0.72, alpha: 1)
            mote.strokeColor = accent
            mote.lineWidth = 1.5
            auraMotesNode.addChild(mote)
        }
        readyAuraNode.addChild(auraMotesNode)
        playerNode.addChild(readyAuraNode)

        // Hero official artwork sprite + Santa Hat
        if let tex = textures[heroId] {
            playerSprite = SKSpriteNode(texture: tex, size: CGSize(width: 58, height: 58))
        } else {
            playerSprite = SKSpriteNode(color: accent, size: CGSize(width: 44, height: 44))
            loadTextureAsync(for: heroId, into: playerSprite)
        }
        playerSprite.addChild(makeSantaHatNode(yOffset: 24))
        playerNode.addChild(playerSprite)
        entityNode.addChild(playerNode)
    }

    func switchPokemon(to index: Int?) {
        guard isRunning, !isPausedGame, party.count > 1 else { return }
        party[activePartyIndex] = (id: heroId, hp: hp, maxHp: maxHp, ult: skillCharge)
        let nextIdx: Int
        if let idx = index, idx >= 0, idx < party.count {
            if idx == activePartyIndex { return }
            nextIdx = idx
        } else {
            nextIdx = (activePartyIndex + 1) % party.count
        }
        activePartyIndex = nextIdx
        let m = party[activePartyIndex]
        let pos = playerNode.position
        playerNode.removeFromParent()

        heroId = m.id
        heroEntry = PokemonRoster.shared.byId[heroId]
        kit = HeroKit.forPokemon(heroEntry)
        hp = m.hp
        maxHp = m.maxHp
        skillCharge = m.ult
        invuln = max(invuln, 0.35)
        if allyNode != nil && allyId == heroId {
            allyNode?.removeFromParent()
            allyNode = nil
            allyLife = 0
        }
        buildPlayerNode()
        playerNode.position = pos
        let col = PokeTypes.uiColor(for: kit.attackType)
        HapticsAndSound.shared.playDash()
        spawnShockwave(at: pos, maxRadius: 95, color: col, duration: 0.26)
        showFloatingText("GO, \(heroEntry?.name.uppercased() ?? "HERO")!", at: CGPoint(x: pos.x, y: pos.y + 38), color: col, size: 14)
        syncHud()
    }

    func learnSecondSkill(id: String) {
        if let sk = SecondSkill.pool.first(where: { $0.id == id }) {
            secondSkill = sk
            secondSkillCharge = 100
            HapticsAndSound.shared.playWaveClear()
        }
        isPausedGame = false
        lastUpdateTime = 0
        startWave(wave + 1)
        gameState?.screen = .playing
        syncHud()
    }

    func triggerSecondSkill() {
        guard isRunning, !isPausedGame, let sk = secondSkill, secondSkillCharge >= 100 else { return }
        secondSkillCharge = 0
        HapticsAndSound.shared.playSkill()
        addShake(mag: 8, duration: 0.25)
        let col = UIColor(sk.color)
        spawnShockwave(at: playerNode.position, maxRadius: 145, color: col, duration: 0.36)
        showFloatingText("\(sk.icon) \(sk.name.uppercased())!", at: CGPoint(x: playerNode.position.x, y: playerNode.position.y + 44), color: col, size: 14)
        let baseDmg = calcBaseDamage()

        if sk.id == "aegis_barrier" {
            invuln = max(invuln, 3.0)
            for b in enemyBullets { b.node.removeFromParent() }
            enemyBullets.removeAll()
            for e in enemies where e.hp > 0 {
                if hypot(e.node.position.x - playerNode.position.x, e.node.position.y - playerNode.position.y) < 220 {
                    damageEnemy(e, rawDmg: baseDmg * 2.2, attackType: "steel", kbX: 0, kbY: 0, fromSkill: true)
                }
            }
        } else if sk.id == "blizzard_freeze" {
            for e in enemies where e.hp > 0 {
                e.paralyzeTimer = max(e.paralyzeTimer, 3.2)
                damageEnemy(e, rawDmg: baseDmg * 2.0, attackType: "ice", kbX: 0, kbY: 0, fromSkill: true)
            }
        } else if sk.id == "recover_haste" {
            hp = min(maxHp, hp + 60)
            boostTimer = max(boostTimer, 5.0)
            for i in 0..<party.count where i != activePartyIndex {
                party[i].hp = min(party[i].maxHp, party[i].hp + 25)
            }
        } else {
            // Draco Meteors / Hurricane Cyclone / Hyper Overdrive burst
            for e in enemies where e.hp > 0 {
                damageEnemy(e, rawDmg: baseDmg * 2.5, attackType: "dragon", kbX: 0, kbY: 0, fromSkill: true)
            }
            boostTimer = max(boostTimer, 4.0)
        }
        syncHud()
    }

    func triggerSummonAlly() {
        guard isRunning, !isPausedGame, wave >= 10, allyNode == nil, allyCooldown <= 0, party.count > 1 else { return }
        let benched = party.enumerated().filter { $0.offset != activePartyIndex }.map { $0.element }
        guard let chosen = benched.randomElement(), let entry = PokemonRoster.shared.byId[chosen.id] else { return }
        let aKit = HeroKit.forPokemon(entry)
        let col = PokeTypes.uiColor(for: aKit.attackType)

        let node = SKNode()
        node.position = CGPoint(x: playerNode.position.x + 48, y: playerNode.position.y)
        node.zPosition = 11
        let halo = SKShapeNode(circleOfRadius: 26)
        halo.strokeColor = .systemYellow
        halo.fillColor = col.withAlphaComponent(0.15)
        halo.lineWidth = 2
        node.addChild(halo)

        let spr = SKSpriteNode(texture: textures[entry.id], color: col, size: CGSize(width: 48, height: 48))
        if textures[entry.id] == nil { loadTextureAsync(for: entry.id, into: spr) }
        spr.addChild(makeSantaHatNode(yOffset: 20))
        node.addChild(spr)
        entityNode.addChild(node)

        allyNode = node
        allyId = entry.id
        allyLife = 12.0
        allyMaxLife = 12.0
        allyFireCooldown = 0.25
        HapticsAndSound.shared.playWaveClear()
        spawnShockwave(at: node.position, maxRadius: 95, color: .systemYellow, duration: 0.3)
        showFloatingText("🤝 ALLY \(entry.name.uppercased())!", at: CGPoint(x: node.position.x, y: node.position.y + 34), color: .systemYellow, size: 14)
        syncHud()
    }

    // MARK: - Waves & Spawning

    private func startWave(_ num: Int) {
        wave = num
        activeBoss = nil
        gameState?.boss = nil

        let bossCfg = bossConfigs[num] ?? (num > 19 && num % 3 == 0 ? bossConfigs[19] : nil)
        let pool = waveSpawns[num] ?? waveSpawns[17]!
        let count = bossCfg != nil ? 5 + num / 3 : 8 + min(20, num * 2)

        spawnQueue = []
        for _ in 0..<count {
            spawnQueue.append((id: pool.randomElement() ?? 41, isBoss: false))
        }
        if let b = bossCfg {
            spawnQueue.insert((id: b.id, isBoss: true), at: 0)
            let name = PokemonRoster.shared.byId[b.id]?.name.uppercased() ?? "BOSS"
            gameState?.presentBanner(top: "BOSS WAVE \(num)", sub: "\(name) — \(b.title)", color: Color(uiColor: b.color))
        } else {
            gameState?.presentBanner(top: "WAVE \(num)", sub: "Defeat \(count) Wild Pokémon", color: .cyan)
        }
        spawnTimer = 0.65
        syncHud()
    }

    private func spawnEnemy(id: Int, isBoss: Bool) {
        guard let entry = PokemonRoster.shared.byId[id] else { return }
        let waveScale = 1.0 + Double(wave - 1) * 0.14
        let accent = PokeTypes.uiColor(for: entry.types.first ?? "normal")

        let node = SKNode()
        node.zPosition = isBoss ? 12 : 8

        let spriteSize: CGFloat = isBoss ? 104 : 50
        let sprite: SKSpriteNode
        if let tex = textures[id] {
            sprite = SKSpriteNode(texture: tex, size: CGSize(width: spriteSize, height: spriteSize))
        } else {
            sprite = SKSpriteNode(color: accent, size: CGSize(width: spriteSize * 0.7, height: spriteSize * 0.7))
            loadTextureAsync(for: id, into: sprite)
        }

        let shadow = SKShapeNode(ellipseOf: CGSize(width: spriteSize * 0.72, height: spriteSize * 0.24))
        shadow.position = CGPoint(x: 0, y: -spriteSize * 0.4)
        shadow.fillColor = UIColor(white: 0, alpha: 0.4)
        shadow.strokeColor = accent.withAlphaComponent(0.6)
        shadow.lineWidth = 1.6
        node.addChild(shadow)
        node.addChild(sprite)

        if isBoss, let bCfg = bossConfigs.values.first(where: { $0.id == id }) {
            let bossHp = (bCfg.hp * (wave > 9 ? 1.0 + Double(wave - 9) * 0.25 : 1.0)).rounded()
            node.position = CGPoint(x: size.width / 2, y: size.height + 50)
            entityNode.addChild(node)
            let boss = EnemyEntity(
                entry: entry, node: node, sprite: sprite, hpBarBg: nil, hpBarFill: nil,
                isBoss: true, bossTitle: bCfg.title, bossColor: bCfg.color, ai: "boss",
                hp: bossHp, speed: bCfg.speed, radius: bCfg.radius, score: bCfg.score,
                contactDmg: 20, fireRate: 1.5
            )
            enemies.append(boss)
            activeBoss = boss
            syncHud()
            return
        }

        let cfg = enemyConfigs[id] ?? enemyConfigs[41]!
        let hpVal = (cfg.hp * waveScale).rounded()

        // Spawn along top/left/right/bottom perimeter
        let edge = Int.random(in: 0..<4)
        let pos: CGPoint
        switch edge {
        case 0: pos = CGPoint(x: CGFloat.random(in: 30...max(40, size.width - 30)), y: size.height + 24)
        case 1: pos = CGPoint(x: size.width + 24, y: CGFloat.random(in: 80...max(100, size.height - 80)))
        case 2: pos = CGPoint(x: CGFloat.random(in: 30...max(40, size.width - 30)), y: -24)
        default: pos = CGPoint(x: -24, y: CGFloat.random(in: 80...max(100, size.height - 80)))
        }
        node.position = pos

        let hpBg = SKShapeNode(rectOf: CGSize(width: 34, height: 4), cornerRadius: 2)
        hpBg.position = CGPoint(x: 0, y: spriteSize * 0.52)
        hpBg.fillColor = UIColor(white: 0.05, alpha: 0.85)
        hpBg.strokeColor = .clear
        hpBg.isHidden = true
        node.addChild(hpBg)

        let hpFill = SKShapeNode(rectOf: CGSize(width: 34, height: 4), cornerRadius: 2)
        hpFill.position = CGPoint(x: 0, y: spriteSize * 0.52)
        hpFill.fillColor = accent
        hpFill.strokeColor = .clear
        hpFill.isHidden = true
        node.addChild(hpFill)

        entityNode.addChild(node)
        enemies.append(EnemyEntity(
            entry: entry, node: node, sprite: sprite, hpBarBg: hpBg, hpBarFill: hpFill,
            isBoss: false, bossTitle: "", bossColor: accent, ai: cfg.ai,
            hp: hpVal, speed: cfg.speed, radius: cfg.radius, score: cfg.score,
            contactDmg: cfg.contactDmg, fireRate: cfg.fireRate
        ))
    }

    // MARK: - Dash & 5 Signature Special Skills

    func triggerDash() {
        guard isRunning, !isPausedGame, dashTimer <= 0, dashActive <= 0 else { return }
        var dx = joyVector.dx
        var dy = joyVector.dy
        let len = hypot(dx, dy)
        if len < 0.1 {
            dx = 0; dy = 1
        } else {
            dx /= len; dy /= len
        }
        dashDir = CGVector(dx: dx, dy: dy)
        dashActive = 0.16
        dashTimer = dashCooldown
        invuln = max(invuln, 0.25)
        HapticsAndSound.shared.playDash()
        spawnParticles(at: playerNode.position, color: PokeTypes.uiColor(for: kit.attackType), count: 10)
    }

    func triggerSpecialSkill() {
        guard isRunning, !isPausedGame, skillCharge >= 100 else { return }
        skillCharge = 0
        invuln = max(invuln, heroId == 9 ? 2.2 : 0.9)
        HapticsAndSound.shared.playSkill()
        addShake(mag: 9, duration: 0.3)

        let col = PokeTypes.uiColor(for: kit.attackType)
        spawnShockwave(at: playerNode.position, maxRadius: 150, color: col, duration: 0.38)
        spawnParticles(at: playerNode.position, color: col, count: 24)
        showFloatingText("\(kit.skillIcon) \(kit.skillName.uppercased())!", at: CGPoint(x: playerNode.position.x, y: playerNode.position.y + 42), color: col, size: 15)

        // Clear enemy bullets on Special Skill activation
        for b in enemyBullets {
            spawnParticles(at: b.node.position, color: col, count: 3)
            b.node.removeFromParent()
        }
        enemyBullets.removeAll()

        let baseDmg = calcBaseDamage()
        let arch = kit.skillArchetype

        if arch == "thunder_storm" {
            // PIKACHU: Thunderbolt Storm (8 staggered sky lightning strikes + Paralysis)
            let fxNode = SKNode()
            fxFrontNode.addChild(fxNode)
            skillEffects.append(SkillEffectEntity(kind: "thunder_storm", node: fxNode, life: 1.5, tickTimer: 0, strikesLeft: 8, damage: baseDmg * 2.4))
        } else if arch == "fire_zone" {
            // CHARIZARD: Blast Burn Inferno (3 fireball rings + 5 burning lava zones)
            let spawnRing: (CGFloat, CGFloat) -> Void = { [weak self] offset, spd in
                guard let self, self.isRunning else { return }
                for i in 0..<14 {
                    let ang = offset + CGFloat(i) * (.pi * 2 / 14)
                    self.spawnPlayerProjectile(angle: ang, speed: spd, damage: baseDmg * 1.85, pierce: 4, radius: 11, fromSkill: true)
                }
            }
            spawnRing(0, 460)
            run(.sequence([.wait(forDuration: 0.14), .run { spawnRing(0.22, 420) }, .wait(forDuration: 0.14), .run { spawnRing(0.44, 380) }]))

            for i in 0..<5 {
                let ang = CGFloat(i) * (.pi * 2 / 5)
                let zx = max(55, min(size.width - 55, playerNode.position.x + cos(ang) * 95))
                let zy = max(95, min(size.height - 95, playerNode.position.y + sin(ang) * 95))
                let zone = SKShapeNode(circleOfRadius: 56)
                zone.position = CGPoint(x: zx, y: zy)
                zone.fillColor = UIColor(red: 0.98, green: 0.45, blue: 0.09, alpha: 0.32)
                zone.strokeColor = UIColor(red: 0.99, green: 0.80, blue: 0.08, alpha: 0.75)
                zone.lineWidth = 2
                zone.glowWidth = 8
                fxBackNode.addChild(zone)
                skillEffects.append(SkillEffectEntity(kind: "fire_zone", node: zone, x: zx, y: zy, life: 4.2, tickTimer: 0.1, damage: baseDmg * 0.7))
            }
        } else if arch == "hydro_vortex" {
            // BLASTOISE: Hydro Vortex Beam (360° rotating twin beams + Water Shell shield)
            let vortexNode = SKNode()
            vortexNode.zPosition = 20
            let shield = SKShapeNode(circleOfRadius: 38)
            shield.fillColor = UIColor(red: 0.22, green: 0.74, blue: 0.97, alpha: 0.22)
            shield.strokeColor = UIColor(red: 0.49, green: 0.83, blue: 0.99, alpha: 0.9)
            shield.lineWidth = 2.5
            shield.glowWidth = 8
            vortexNode.addChild(shield)

            for dir: CGFloat in [-1, 1] {
                let beam = SKShapeNode(rectOf: CGSize(width: 220, height: 18), cornerRadius: 9)
                beam.position = CGPoint(x: dir * 110, y: 0)
                beam.fillColor = UIColor(red: 0.22, green: 0.74, blue: 0.97, alpha: 0.78)
                beam.strokeColor = UIColor(red: 0.88, green: 0.96, blue: 1, alpha: 0.95)
                beam.lineWidth = 2
                beam.glowWidth = 8
                vortexNode.addChild(beam)
            }
            fxFrontNode.addChild(vortexNode)
            skillEffects.append(SkillEffectEntity(kind: "hydro_vortex", node: vortexNode, life: 2.2, tickTimer: 0, damage: baseDmg * 1.1))
        } else if arch == "solar_beam" {
            // VENUSAUR: Solar Beam Bloom (aimed piercing Solar Beam + +35 HP Synthesis heal)
            hp = min(maxHp, hp + 35)
            showFloatingText("+35 HP SYNTHESIS", at: CGPoint(x: playerNode.position.x, y: playerNode.position.y + 26), color: .systemGreen, size: 14)
            let beamNode = SKNode()
            beamNode.zPosition = 20
            let outer = SKShapeNode(rectOf: CGSize(width: 680, height: 36), cornerRadius: 18)
            outer.position = CGPoint(x: 340, y: 0)
            outer.fillColor = UIColor(red: 0.13, green: 0.77, blue: 0.37, alpha: 0.55)
            outer.strokeColor = .clear
            outer.glowWidth = 12
            beamNode.addChild(outer)

            let inner = SKShapeNode(rectOf: CGSize(width: 680, height: 14), cornerRadius: 7)
            inner.position = CGPoint(x: 340, y: 0)
            inner.fillColor = UIColor(red: 1, green: 0.98, blue: 0.85, alpha: 0.95)
            inner.strokeColor = .clear
            beamNode.addChild(inner)

            fxFrontNode.addChild(beamNode)
            let aim = nearestEnemyAngle() ?? .pi / 2
            skillEffects.append(SkillEffectEntity(kind: "solar_beam", node: beamNode, angle: aim, life: 1.65, tickTimer: 0, damage: baseDmg * 1.3))
        } else {
            // GENGAR: Nightmare Black Hole (pulls enemies, drains HP, detonates!)
            let targetPos = nearestEnemy()?.node.position ?? CGPoint(x: size.width / 2, y: size.height * 0.62)
            let holeNode = SKNode()
            holeNode.position = targetPos
            let outer = SKShapeNode(circleOfRadius: 88)
            outer.fillColor = UIColor(red: 0.66, green: 0.33, blue: 0.97, alpha: 0.28)
            outer.strokeColor = UIColor(red: 0.85, green: 0.71, blue: 0.99, alpha: 0.75)
            outer.lineWidth = 2
            outer.glowWidth = 10
            holeNode.addChild(outer)

            let core = SKShapeNode(circleOfRadius: 22)
            core.fillColor = UIColor(red: 0.04, green: 0.01, blue: 0.09, alpha: 0.98)
            core.strokeColor = UIColor(red: 0.91, green: 0.47, blue: 0.98, alpha: 0.95)
            core.lineWidth = 2.5
            holeNode.addChild(core)

            fxBackNode.addChild(holeNode)
            skillEffects.append(SkillEffectEntity(kind: "black_hole", node: holeNode, x: targetPos.x, y: targetPos.y, life: 2.5, tickTimer: 0.15, damage: baseDmg * 0.85, detonateDamage: baseDmg * 3.4))
        }

        syncHud()
    }

    // MARK: - Touch Handling (Floating Virtual Joystick)

    override func touchesBegan(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard isRunning, !isPausedGame else { return }
        if moveTouch == nil, let t = touches.first {
            moveTouch = t
            let pt = t.location(in: self)
            joyOrigin = pt
            joyVector = .zero
            joyBaseNode.position = pt
            joyKnobNode.position = pt
            joyBaseNode.isHidden = false
            joyKnobNode.isHidden = false
        }
    }

    override func touchesMoved(_ touches: Set<UITouch>, with event: UIEvent?) {
        guard let mt = moveTouch, touches.contains(mt) else { return }
        let pt = mt.location(in: self)
        let dx = pt.x - joyOrigin.x
        let dy = pt.y - joyOrigin.y
        let maxR: CGFloat = 46
        let dist = hypot(dx, dy)
        if dist > 0.01 {
            let clamped = min(dist, maxR)
            let nx = dx / dist
            let ny = dy / dist
            joyKnobNode.position = CGPoint(x: joyOrigin.x + nx * clamped, y: joyOrigin.y + ny * clamped)
            joyVector = CGVector(dx: nx * (clamped / maxR), dy: ny * (clamped / maxR))
        }
    }

    override func touchesEnded(_ touches: Set<UITouch>, with event: UIEvent?) {
        if let mt = moveTouch, touches.contains(mt) {
            moveTouch = nil
            joyVector = .zero
            joyBaseNode.isHidden = true
            joyKnobNode.isHidden = true
        }
    }

    override func touchesCancelled(_ touches: Set<UITouch>, with event: UIEvent?) {
        touchesEnded(touches, with: event)
    }

    // MARK: - Main 60 FPS Loop

    override func update(_ currentTime: TimeInterval) {
        guard isRunning, !isPausedGame else { return }
        if lastUpdateTime == 0 { lastUpdateTime = currentTime; return }
        let dt = min(0.05, max(0.001, currentTime - lastUpdateTime))
        lastUpdateTime = currentTime
        elapsed += dt

        updateSnow(dt)
        updateCameraShake(dt)
        updatePlayer(dt)
        updateAlly(dt)
        updateSpawner(dt)
        updateProjectiles(dt)
        updateSkillEffects(dt)
        updateEnemies(dt)
        updateEnemyBullets(dt)
        updatePickups(dt)

        // Check wave completion
        if spawnQueue.isEmpty && enemies.isEmpty {
            HapticsAndSound.shared.playWaveClear()
            for b in enemyBullets { b.node.removeFromParent() }
            enemyBullets.removeAll()
            isPausedGame = true
            moveTouch = nil
            joyVector = .zero
            joyBaseNode.isHidden = true
            joyKnobNode.isHidden = true
            if wave == 10 && secondSkill == nil {
                gameState?.secondSkillChoices = Array(SecondSkill.pool.shuffled().prefix(3))
                gameState?.screen = .learnSkill2
            } else if wave == 19 && !endless {
                gameState?.screen = .victory
            } else {
                gameState?.upgradeChoices = Array(PokeUpgrade.pool.shuffled().prefix(3))
                gameState?.screen = .upgrade
            }
            syncHud()
            return
        }

        hudSyncTimer -= dt
        if hudSyncTimer <= 0 {
            hudSyncTimer = 0.08
            syncHud()
        }
    }

    private func updateSnow(_ dt: Double) {
        for sf in snowflakes {
            sf.node.position.y += sf.vy * CGFloat(dt)
            sf.node.position.x += (sf.vx + CGFloat(sin(elapsed * 1.4 + sf.phase) * 12)) * CGFloat(dt)
            if sf.node.position.y < -10 {
                sf.node.position.y = size.height + 10
                sf.node.position.x = CGFloat.random(in: 0...max(10, size.width))
            }
            if sf.node.position.x < -10 { sf.node.position.x = size.width + 10 }
            if sf.node.position.x > size.width + 10 { sf.node.position.x = -10 }
        }
    }

    private func updateAlly(_ dt: Double) {
        if allyCooldown > 0 { allyCooldown = max(0, allyCooldown - dt) }
        guard let node = allyNode else { return }
        allyLife -= dt
        if allyLife <= 0 {
            node.removeFromParent()
            allyNode = nil
            allyCooldown = 18.0
            syncHud()
            return
        }
        allyOrbitAngle += CGFloat(dt) * 1.5
        let tx = max(32, min(size.width - 32, playerNode.position.x + cos(allyOrbitAngle) * 62))
        let ty = max(95, min(size.height - 110, playerNode.position.y + sin(allyOrbitAngle) * 62))
        node.position.x += (tx - node.position.x) * min(1, CGFloat(dt) * 6)
        node.position.y += (ty - node.position.y) * min(1, CGFloat(dt) * 6)

        allyFireCooldown -= dt
        if allyFireCooldown <= 0, let target = nearestEnemy() {
            let aEntry = PokemonRoster.shared.byId[allyId]
            let aKit = HeroKit.forPokemon(aEntry)
            allyFireCooldown = 1.0 / max(2.2, aKit.fireRate * 0.9)
            let ang = atan2(target.node.position.y - node.position.y, target.node.position.x - node.position.x)
            let col = PokeTypes.uiColor(for: aKit.attackType)
            let prNode = SKShapeNode(circleOfRadius: 6)
            prNode.position = node.position
            prNode.fillColor = col
            prNode.strokeColor = .white
            prNode.lineWidth = 1.2
            fxFrontNode.addChild(prNode)
            projectiles.append(ProjectileEntity(
                node: prNode, vx: cos(ang) * aKit.projectileSpeed, vy: sin(ang) * aKit.projectileSpeed,
                radius: 6, type: aKit.attackType, damage: calcBaseDamage() * 0.75,
                pierce: aKit.pierce, chain: aKit.chain, homing: aKit.homing,
                knockback: 45, life: 1.3, fromSkill: false
            ))
        }
    }

    private func updateCameraShake(_ dt: Double) {
        if shakeTime > 0 {
            shakeTime = max(0, shakeTime - dt)
            let sx = CGFloat.random(in: -shakeMag...shakeMag)
            let sy = CGFloat.random(in: -shakeMag...shakeMag)
            worldNode.position = CGPoint(x: sx, y: sy)
            if shakeTime == 0 { worldNode.position = .zero }
        }
    }

    private func addShake(mag: CGFloat, duration: Double) {
        guard gameState?.screenShake == true else { return }
        shakeMag = max(shakeMag, mag)
        shakeTime = max(shakeTime, duration)
    }

    private func updatePlayer(_ dt: Double) {
        dashTimer = max(0, dashTimer - dt)
        invuln = max(0, invuln - dt)
        boostTimer = max(0, boostTimer - dt)
        if comboTimer > 0 {
            comboTimer -= dt
            if comboTimer <= 0 { combo = 0 }
        }

        // Passive charge trickle in active combat
        if !enemies.isEmpty && skillEffects.isEmpty {
            if skillCharge < 100 {
                skillCharge = min(100, skillCharge + 1.8 * skillChargeMult * dt)
            }
            if secondSkill != nil && secondSkillCharge < 100 {
                secondSkillCharge = min(100, secondSkillCharge + 1.8 * skillChargeMult * dt)
            }
        }

        // Animate Ready Aura
        let ready = skillCharge >= 100
        readyAuraNode.isHidden = !ready
        if ready {
            auraArcsNode.zRotation = CGFloat(elapsed * 2.4)
            auraMotesNode.zRotation = CGFloat(-elapsed * 3.0)
            let s = 1.0 + sin(elapsed * 5.5) * 0.05
            readyAuraNode.setScale(CGFloat(s))
        }

        // Move player
        if dashActive > 0 {
            dashActive -= dt
            let spd = moveSpeed * 3.0
            playerNode.position.x += dashDir.dx * spd * CGFloat(dt)
            playerNode.position.y += dashDir.dy * spd * CGFloat(dt)
        } else {
            playerNode.position.x += joyVector.dx * moveSpeed * CGFloat(dt)
            playerNode.position.y += joyVector.dy * moveSpeed * CGFloat(dt)
        }

        // Clamp within iPhone safe play area
        let padX: CGFloat = 28
        let padBottom: CGFloat = 90
        let padTop: CGFloat = 110
        playerNode.position.x = max(padX, min(size.width - padX, playerNode.position.x))
        playerNode.position.y = max(padBottom, min(size.height - padTop, playerNode.position.y))

        playerSprite.position.y = CGFloat(sin(elapsed * 6.5) * 2.5)
        playerNode.alpha = (invuln > 0 && Int(elapsed * 16) % 2 == 0) ? 0.5 : 1.0

        // Smart Auto-Aim & Auto-Fire at closest wild Pokémon
        fireCooldown -= dt
        if let targetAng = nearestEnemyAngle() {
            playerSprite.xScale = cos(targetAng) >= 0 ? 1 : -1
            if fireCooldown <= 0 {
                let boost = boostTimer > 0 ? 1.45 : 1.0
                fireCooldown = 1.0 / (kit.fireRate * fireRateMult * boost)
                fireWeapon(aimAngle: targetAng)
            }
        }
    }

    private func nearestEnemy() -> EnemyEntity? {
        var best: EnemyEntity?
        var bestDist: CGFloat = .greatestFiniteMagnitude
        for e in enemies where e.hp > 0 {
            let d = hypot(e.node.position.x - playerNode.position.x, e.node.position.y - playerNode.position.y)
            if d < bestDist { bestDist = d; best = e }
        }
        return best
    }

    private func nearestEnemyAngle() -> CGFloat? {
        guard let target = nearestEnemy() else { return nil }
        return atan2(target.node.position.y - playerNode.position.y, target.node.position.x - playerNode.position.x)
    }

    private func calcBaseDamage() -> Double {
        let statPower = Double(max(heroEntry?.stats.attack ?? 80, heroEntry?.stats.spAttack ?? 80))
        return (13.0 + statPower * 0.14) * kit.damageMult * (1.0 + damageBonus)
    }

    private func fireWeapon(aimAngle: CGFloat) {
        let count = kit.projectileCount + extraProjectiles
        let dmg = calcBaseDamage()
        let speed = kit.projectileSpeed * projSpeedMult
        let pierce = kit.pierce + bonusPierce

        for i in 0..<count {
            let offset: CGFloat = count == 1 ? 0 : (CGFloat(i) / CGFloat(count - 1) - 0.5) * kit.spread * CGFloat(min(count - 1, 3))
            spawnPlayerProjectile(angle: aimAngle + offset, speed: speed, damage: dmg, pierce: pierce, radius: kit.attackType == "fire" ? 9 : 7, fromSkill: false)
        }
        HapticsAndSound.shared.playShoot(type: kit.attackType)
    }

    private func spawnPlayerProjectile(angle: CGFloat, speed: CGFloat, damage: Double, pierce: Int, radius: CGFloat, fromSkill: Bool) {
        let col = PokeTypes.uiColor(for: kit.attackType)
        let node = SKShapeNode(circleOfRadius: radius)
        node.position = CGPoint(x: playerNode.position.x + cos(angle) * 18, y: playerNode.position.y + sin(angle) * 18)
        node.fillColor = col
        node.strokeColor = .white
        node.lineWidth = 1.5
        node.glowWidth = fromSkill ? 8 : 5
        node.zPosition = 15
        fxFrontNode.addChild(node)

        projectiles.append(ProjectileEntity(
            node: node, vx: cos(angle) * speed, vy: sin(angle) * speed,
            radius: radius, type: kit.attackType, damage: damage,
            pierce: pierce, chain: kit.chain, homing: kit.homing,
            knockback: kit.knockback, life: 1.5, fromSkill: fromSkill
        ))
    }

    private func updateSpawner(_ dt: Double) {
        guard !spawnQueue.isEmpty else { return }
        spawnTimer -= dt
        if spawnTimer <= 0 && enemies.count < 14 {
            let next = spawnQueue.removeFirst()
            spawnEnemy(id: next.id, isBoss: next.isBoss)
            spawnTimer = next.isBoss ? 1.8 : max(0.48, 1.35 - Double(wave) * 0.08)
        }
    }

    private func updateProjectiles(_ dt: Double) {
        for i in stride(from: projectiles.count - 1, through: 0, by: -1) {
            let pr = projectiles[i]
            pr.life -= dt

            if pr.homing > 0, let target = nearestEnemy(), !pr.hitIds.contains(ObjectIdentifier(target)) {
                let curAng = atan2(pr.vy, pr.vx)
                let targAng = atan2(target.node.position.y - pr.node.position.y, target.node.position.x - pr.node.position.x)
                var diff = targAng - curAng
                while diff > .pi { diff -= .pi * 2 }
                while diff < -.pi { diff += .pi * 2 }
                let newAng = curAng + max(-pr.homing * CGFloat(dt), min(pr.homing * CGFloat(dt), diff))
                let spd = hypot(pr.vx, pr.vy)
                pr.vx = cos(newAng) * spd
                pr.vy = sin(newAng) * spd
            }

            pr.node.position.x += pr.vx * CGFloat(dt)
            pr.node.position.y += pr.vy * CGFloat(dt)

            if pr.life <= 0 || pr.node.position.x < -40 || pr.node.position.x > size.width + 40 || pr.node.position.y < -40 || pr.node.position.y > size.height + 40 {
                pr.node.removeFromParent()
                projectiles.remove(at: i)
                continue
            }

            var consumed = false
            for e in enemies where e.hp > 0 {
                let eid = ObjectIdentifier(e)
                if pr.hitIds.contains(eid) { continue }
                let d = hypot(e.node.position.x - pr.node.position.x, e.node.position.y - pr.node.position.y)
                if d <= e.radius + pr.radius {
                    pr.hitIds.insert(eid)
                    let norm = max(1, hypot(pr.vx, pr.vy))
                    damageEnemy(e, rawDmg: pr.damage, attackType: pr.type, kbX: (pr.vx / norm) * pr.knockback, kbY: (pr.vy / norm) * pr.knockback, fromSkill: pr.fromSkill)
                    if pr.chain > 0 { triggerChainLightning(from: e, dmg: pr.damage * 0.55, fromSkill: pr.fromSkill) }
                    if pr.pierce > 0 { pr.pierce -= 1 } else { consumed = true; break }
                }
            }
            if consumed {
                pr.node.removeFromParent()
                projectiles.remove(at: i)
            }
        }
    }

    private func triggerChainLightning(from source: EnemyEntity, dmg: Double, fromSkill: Bool) {
        var best: EnemyEntity?
        var bestDist: CGFloat = 150
        for other in enemies where other !== source && other.hp > 0 {
            let d = hypot(other.node.position.x - source.node.position.x, other.node.position.y - source.node.position.y)
            if d < bestDist { bestDist = d; best = other }
        }
        guard let target = best else { return }
        let path = CGMutablePath()
        path.move(to: source.node.position)
        path.addLine(to: target.node.position)
        let bolt = SKShapeNode(path: path)
        bolt.strokeColor = UIColor(red: 0.99, green: 0.88, blue: 0.28, alpha: 1)
        bolt.lineWidth = 2.5
        bolt.glowWidth = 6
        fxFrontNode.addChild(bolt)
        bolt.run(.sequence([.fadeOut(withDuration: 0.14), .removeFromParent()]))
        damageEnemy(target, rawDmg: dmg, attackType: "electric", kbX: 0, kbY: 0, fromSkill: fromSkill)
    }

    private func updateSkillEffects(_ dt: Double) {
        let pointToSeg: (CGPoint, CGPoint, CGPoint) -> CGFloat = { p, a, b in
            let dx = b.x - a.x, dy = b.y - a.y
            let lenSq = max(1, dx * dx + dy * dy)
            let t = max(0, min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq))
            return hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
        }

        for i in stride(from: skillEffects.count - 1, through: 0, by: -1) {
            let fx = skillEffects[i]
            fx.life -= dt

            if fx.kind == "thunder_storm" {
                fx.tickTimer -= dt
                if fx.strikesLeft > 0 && fx.tickTimer <= 0 {
                    fx.strikesLeft -= 1
                    fx.tickTimer = 0.12
                    let target = enemies.filter { $0.hp > 0 }.randomElement()
                    let tx = target?.node.position.x ?? CGFloat.random(in: 50...max(60, size.width - 50))
                    let ty = target?.node.position.y ?? CGFloat.random(in: 120...max(140, size.height - 120))
                    spawnSkyLightning(to: CGPoint(x: tx, y: ty))
                    spawnShockwave(at: CGPoint(x: tx, y: ty), maxRadius: 85, color: PokeTypes.uiColor(for: "electric"), duration: 0.26)
                    for e in enemies where e.hp > 0 {
                        if hypot(e.node.position.x - tx, e.node.position.y - ty) <= 85 + e.radius {
                            e.paralyzeTimer = max(e.paralyzeTimer, 2.4)
                            damageEnemy(e, rawDmg: fx.damage, attackType: "electric", kbX: 0, kbY: 0, fromSkill: true)
                        }
                    }
                }
            } else if fx.kind == "fire_zone" {
                fx.tickTimer -= dt
                fx.node.alpha = CGFloat(min(1.0, fx.life / 0.8))
                if fx.tickTimer <= 0 {
                    fx.tickTimer = 0.32
                    for e in enemies where e.hp > 0 {
                        if hypot(e.node.position.x - fx.x, e.node.position.y - fx.y) <= 58 + e.radius {
                            damageEnemy(e, rawDmg: fx.damage, attackType: "fire", kbX: 0, kbY: 0, fromSkill: true)
                        }
                    }
                }
            } else if fx.kind == "hydro_vortex" {
                fx.angle += CGFloat(dt) * 4.4
                fx.node.position = playerNode.position
                fx.node.zRotation = fx.angle
                let a1 = fx.angle
                let a2 = fx.angle + .pi
                let p1 = CGPoint(x: playerNode.position.x + cos(a1) * 220, y: playerNode.position.y + sin(a1) * 220)
                let p2 = CGPoint(x: playerNode.position.x + cos(a2) * 220, y: playerNode.position.y + sin(a2) * 220)
                for bi in stride(from: enemyBullets.count - 1, through: 0, by: -1) {
                    let b = enemyBullets[bi]
                    if pointToSeg(b.node.position, playerNode.position, p1) <= 22 || pointToSeg(b.node.position, playerNode.position, p2) <= 22 {
                        b.node.removeFromParent()
                        enemyBullets.remove(at: bi)
                    }
                }
                fx.tickTimer -= dt
                if fx.tickTimer <= 0 {
                    fx.tickTimer = 0.14
                    for e in enemies where e.hp > 0 {
                        if pointToSeg(e.node.position, playerNode.position, p1) <= 22 + e.radius || pointToSeg(e.node.position, playerNode.position, p2) <= 22 + e.radius {
                            damageEnemy(e, rawDmg: fx.damage, attackType: "water", kbX: cos(a1) * 120, kbY: sin(a1) * 120, fromSkill: true)
                        }
                    }
                }
            } else if fx.kind == "solar_beam" {
                if let targetAng = nearestEnemyAngle() {
                    var diff = targetAng - fx.angle
                    while diff > .pi { diff -= .pi * 2 }
                    while diff < -.pi { diff += .pi * 2 }
                    fx.angle += max(-2.4 * CGFloat(dt), min(2.4 * CGFloat(dt), diff))
                }
                fx.node.position = playerNode.position
                fx.node.zRotation = fx.angle
                fx.tickTimer -= dt
                if fx.tickTimer <= 0 {
                    fx.tickTimer = 0.14
                    let endPt = CGPoint(x: playerNode.position.x + cos(fx.angle) * 680, y: playerNode.position.y + sin(fx.angle) * 680)
                    for e in enemies where e.hp > 0 {
                        if pointToSeg(e.node.position, playerNode.position, endPt) <= 26 + e.radius {
                            damageEnemy(e, rawDmg: fx.damage, attackType: "grass", kbX: 0, kbY: 0, fromSkill: true)
                        }
                    }
                }
            } else if fx.kind == "black_hole" {
                fx.node.zRotation += CGFloat(dt) * 4.0
                for e in enemies where !e.isBoss && e.hp > 0 {
                    let dx = fx.x - e.node.position.x
                    let dy = fx.y - e.node.position.y
                    let d = hypot(dx, dy)
                    if d < 220 && d > 16 {
                        e.node.position.x += (dx / d) * 190 * CGFloat(dt)
                        e.node.position.y += (dy / d) * 190 * CGFloat(dt)
                    }
                }
                fx.tickTimer -= dt
                if fx.tickTimer <= 0 {
                    fx.tickTimer = 0.25
                    for e in enemies where e.hp > 0 {
                        if hypot(e.node.position.x - fx.x, e.node.position.y - fx.y) <= 95 + e.radius {
                            damageEnemy(e, rawDmg: fx.damage, attackType: "ghost", kbX: 0, kbY: 0, fromSkill: true)
                        }
                    }
                }
                if fx.life <= 0 {
                    addShake(mag: 10, duration: 0.25)
                    spawnShockwave(at: CGPoint(x: fx.x, y: fx.y), maxRadius: 190, color: PokeTypes.uiColor(for: "ghost"), duration: 0.4)
                    spawnParticles(at: CGPoint(x: fx.x, y: fx.y), color: PokeTypes.uiColor(for: "ghost"), count: 28)
                    for e in enemies where e.hp > 0 {
                        if hypot(e.node.position.x - fx.x, e.node.position.y - fx.y) <= 185 + e.radius {
                            damageEnemy(e, rawDmg: fx.detonateDamage, attackType: "ghost", kbX: 0, kbY: 0, fromSkill: true)
                        }
                    }
                }
            }

            if fx.life <= 0 && (fx.kind != "thunder_storm" || fx.strikesLeft <= 0) {
                fx.node.removeFromParent()
                skillEffects.remove(at: i)
            }
        }
    }

    private func spawnSkyLightning(to target: CGPoint) {
        let path = CGMutablePath()
        path.move(to: CGPoint(x: target.x, y: size.height))
        for seg in 1...6 {
            let t = CGFloat(seg) / 6.0
            let py = size.height + (target.y - size.height) * t
            let px = target.x + (seg == 6 ? 0 : CGFloat.random(in: -22...22))
            path.addLine(to: CGPoint(x: px, y: py))
        }
        let bolt = SKShapeNode(path: path)
        bolt.strokeColor = UIColor(red: 1, green: 0.96, blue: 0.65, alpha: 1)
        bolt.lineWidth = 5
        bolt.glowWidth = 10
        bolt.zPosition = 25
        fxFrontNode.addChild(bolt)
        bolt.run(.sequence([.fadeOut(withDuration: 0.24), .removeFromParent()]))
    }

    private func damageEnemy(_ e: EnemyEntity, rawDmg: Double, attackType: String, kbX: CGFloat, kbY: CGFloat, fromSkill: Bool) {
        guard e.hp > 0 else { return }
        let mult = PokeTypes.effectiveness(attack: attackType, defenderTypes: e.entry.types)
        let dmg = max(1, Int((rawDmg * mult).rounded()))
        e.hp -= Double(dmg)

        if !e.isBoss {
            e.node.position.x += kbX * 0.04
            e.node.position.y += kbY * 0.04
        }

        e.sprite.run(.sequence([.colorize(with: .white, colorBlendFactor: 0.8, duration: 0.04), .colorize(withColorBlendFactor: 0, duration: 0.06)]))
        HapticsAndSound.shared.playHit(superEffective: mult >= 1.5)

        if mult >= 1.5 {
            showFloatingText("\(dmg) SUPER!", at: CGPoint(x: e.node.position.x, y: e.node.position.y + e.radius), color: .systemYellow, size: 13)
        } else if mult <= 0.6 {
            showFloatingText("\(dmg) RESIST", at: CGPoint(x: e.node.position.x, y: e.node.position.y + e.radius), color: .lightGray, size: 10)
        } else {
            showFloatingText("\(dmg)", at: CGPoint(x: e.node.position.x, y: e.node.position.y + e.radius), color: .white, size: 12)
        }

        if let bg = e.hpBarBg, let fill = e.hpBarFill, !e.isBoss {
            bg.isHidden = false
            fill.isHidden = false
            fill.xScale = max(0.01, CGFloat(e.hp / e.maxHp))
        }

        if !fromSkill {
            skillCharge = min(100, skillCharge + (e.isBoss ? 1.5 : 2.4) * skillChargeMult)
            if secondSkill != nil {
                secondSkillCharge = min(100, secondSkillCharge + (e.isBoss ? 1.5 : 2.2) * skillChargeMult)
            }
        }

        if e.hp <= 0 {
            if let idx = enemies.firstIndex(where: { $0 === e }) {
                enemies.remove(at: idx)
            }
            e.node.removeFromParent()
            kills += 1
            combo += 1
            comboTimer = 3.2
            let earned = Int((Double(e.score) * min(2.5, 1.0 + Double(combo) * 0.05)).rounded())
            score += earned
            gameState?.addPoints(earned)
            if !fromSkill {
                skillCharge = min(100, skillCharge + (e.isBoss ? 35 : 7) * skillChargeMult)
                if secondSkill != nil {
                    secondSkillCharge = min(100, secondSkillCharge + (e.isBoss ? 30 : 6) * skillChargeMult)
                }
            }
            spawnParticles(at: e.node.position, color: PokeTypes.uiColor(for: e.entry.types.first ?? "normal"), count: e.isBoss ? 32 : 12)
            if e.isBoss {
                addShake(mag: 12, duration: 0.35)
                activeBoss = nil
                gameState?.boss = nil
                // Boss-only Summon Pokéball drop (with chance) + HP/MP/Candy drops
                if Double.random(in: 0...1) < 0.70 { spawnPickup(at: CGPoint(x: e.node.position.x - 20, y: e.node.position.y), kind: "heal") }
                if Double.random(in: 0...1) < 0.65 { spawnPickup(at: CGPoint(x: e.node.position.x + 20, y: e.node.position.y), kind: "ult") }
                if Double.random(in: 0...1) < 0.60 { spawnPickup(at: CGPoint(x: e.node.position.x, y: e.node.position.y + 20), kind: "candy") }
                let owned = Set(party.map { $0.id })
                let unlocked = Array(gameState?.unlockedIds ?? Set(PokemonRoster.starterIds)).filter { !owned.contains($0) }
                let chance = faintedHeroIds.isEmpty ? 0.65 : 0.80
                if !unlocked.isEmpty && Double.random(in: 0...1) < chance {
                    spawnPickup(at: CGPoint(x: e.node.position.x, y: e.node.position.y - 20), kind: "summon:\(unlocked.randomElement()!)")
                }
            } else {
                // Small enemies never drop Summon Pokéballs — only HP/MP/Candy
                let r = Double.random(in: 0...1)
                if r < 0.13 { spawnPickup(at: e.node.position, kind: "heal") }
                else if r < 0.22 { spawnPickup(at: e.node.position, kind: "ult") }
                else if r < 0.28 { spawnPickup(at: e.node.position, kind: "candy") }
            }
        }
    }

    private func updateEnemies(_ dt: Double) {
        let pPos = playerNode.position
        for e in enemies where e.hp > 0 {
            e.paralyzeTimer = max(0, e.paralyzeTimer - dt)
            let mDt = CGFloat(e.paralyzeTimer > 0 ? dt * 0.3 : dt)
            let dx = pPos.x - e.node.position.x
            let dy = pPos.y - e.node.position.y
            let dist = max(1, hypot(dx, dy))
            e.sprite.xScale = dx >= 0 ? 1 : -1

            if e.isBoss {
                if e.node.position.y > size.height - 135 {
                    e.node.position.y -= 110 * mDt
                } else {
                    if dist > 165 {
                        e.node.position.x += (dx / dist) * e.speed * mDt
                        e.node.position.y += (dy / dist) * e.speed * mDt
                    } else {
                        e.node.position.x += (-dy / dist) * e.speed * 0.65 * mDt
                        e.node.position.y += (dx / dist) * e.speed * 0.65 * mDt
                    }
                    e.fireTimer -= Double(mDt)
                    if e.fireTimer <= 0 {
                        let pat = e.patternIndex % 3
                        e.patternIndex += 1
                        let aim = atan2(dy, dx)
                        let col = e.bossColor
                        if pat == 0 {
                            e.spiralAngle += 0.35
                            let n = e.entry.id == 150 ? 14 : 10
                            for k in 0..<n {
                                spawnEnemyBullet(from: e.node.position, angle: e.spiralAngle + CGFloat(k) * (.pi * 2 / CGFloat(n)), speed: 185, color: col, dmg: 13)
                            }
                            e.fireTimer = 1.65
                        } else if pat == 1 {
                            for k in -2...2 {
                                spawnEnemyBullet(from: e.node.position, angle: aim + CGFloat(k) * 0.2, speed: 225, color: col, dmg: 14)
                            }
                            e.fireTimer = 1.4
                        } else {
                            if e.entry.id == 150 {
                                e.node.position = CGPoint(x: CGFloat.random(in: 70...max(80, size.width - 70)), y: CGFloat.random(in: size.height * 0.45...max(size.height * 0.5, size.height - 130)))
                            }
                            for k in 0..<8 {
                                spawnEnemyBullet(from: e.node.position, angle: CGFloat(k) * (.pi * 2 / 8), speed: 205, color: col, dmg: 14)
                            }
                            e.fireTimer = 1.6
                        }
                    }
                }
            } else if e.ai == "shooter" {
                if dist > 180 {
                    e.node.position.x += (dx / dist) * e.speed * mDt
                    e.node.position.y += (dy / dist) * e.speed * mDt
                } else {
                    e.node.position.x += (-dy / dist) * e.speed * 0.5 * mDt
                    e.node.position.y += (dx / dist) * e.speed * 0.5 * mDt
                }
                e.fireTimer -= Double(mDt)
                if e.fireTimer <= 0 {
                    e.fireTimer = e.fireRate
                    spawnEnemyBullet(from: e.node.position, angle: atan2(dy, dx), speed: 200, color: PokeTypes.uiColor(for: e.entry.types.first ?? "normal"), dmg: 10)
                }
            } else if e.ai == "teleporter" {
                e.node.position.x += (dx / dist) * e.speed * 0.6 * mDt
                e.node.position.y += (dy / dist) * e.speed * 0.6 * mDt
                e.specialTimer -= Double(mDt)
                if e.specialTimer <= 0 {
                    e.specialTimer = 3.4
                    let ang = CGFloat.random(in: 0...(.pi * 2))
                    e.node.position = CGPoint(
                        x: max(36, min(size.width - 36, pPos.x + cos(ang) * 140)),
                        y: max(100, min(size.height - 110, pPos.y + sin(ang) * 140))
                    )
                    let aim = atan2(pPos.y - e.node.position.y, pPos.x - e.node.position.x)
                    for k in -1...1 {
                        spawnEnemyBullet(from: e.node.position, angle: aim + CGFloat(k) * 0.24, speed: 190, color: PokeTypes.uiColor(for: e.entry.types.first ?? "ghost"), dmg: 10)
                    }
                }
            } else {
                e.node.position.x += (dx / dist) * e.speed * mDt
                e.node.position.y += (dy / dist) * e.speed * mDt
            }

            // Pairwise soft separation
            if !e.isBoss {
                for other in enemies where other !== e && !other.isBoss && other.hp > 0 {
                    let sx = e.node.position.x - other.node.position.x
                    let sy = e.node.position.y - other.node.position.y
                    let minDist = e.radius + other.radius
                    let sd = hypot(sx, sy)
                    if sd > 0.01 && sd < minDist {
                        let push = ((minDist - sd) / minDist) * 110 * CGFloat(dt)
                        e.node.position.x += (sx / sd) * push
                        e.node.position.y += (sy / sd) * push
                    }
                }
            }

            if hypot(pPos.x - e.node.position.x, pPos.y - e.node.position.y) < 20 + e.radius - 4 {
                damagePlayer(e.contactDmg)
            }
        }
    }

    private func spawnEnemyBullet(from pos: CGPoint, angle: CGFloat, speed: CGFloat, color: UIColor, dmg: Double) {
        let b = SKShapeNode(circleOfRadius: 6)
        b.position = pos
        b.fillColor = color
        b.strokeColor = UIColor(red: 0.99, green: 0.64, blue: 0.69, alpha: 1)
        b.lineWidth = 1.6
        b.glowWidth = 4
        b.zPosition = 16
        fxFrontNode.addChild(b)
        enemyBullets.append(EnemyBulletEntity(node: b, vx: cos(angle) * speed, vy: sin(angle) * speed, radius: 6, damage: dmg, life: 4.0))
    }

    private func updateEnemyBullets(_ dt: Double) {
        let pPos = playerNode.position
        for i in stride(from: enemyBullets.count - 1, through: 0, by: -1) {
            let b = enemyBullets[i]
            b.life -= dt
            b.node.position.x += b.vx * CGFloat(dt)
            b.node.position.y += b.vy * CGFloat(dt)
            if b.life <= 0 || b.node.position.x < -20 || b.node.position.x > size.width + 20 || b.node.position.y < -20 || b.node.position.y > size.height + 20 {
                b.node.removeFromParent()
                enemyBullets.remove(at: i)
                continue
            }
            if hypot(b.node.position.x - pPos.x, b.node.position.y - pPos.y) < 18 + b.radius {
                damagePlayer(b.damage)
                b.node.removeFromParent()
                enemyBullets.remove(at: i)
            }
        }
    }

    private func damagePlayer(_ rawDmg: Double) {
        guard invuln <= 0 else { return }
        let dmg = max(3, (rawDmg * (1.0 - armor)).rounded())
        hp = max(0, hp - dmg)
        invuln = 0.72
        combo = 0
        HapticsAndSound.shared.playHurt()
        addShake(mag: 7, duration: 0.2)
        spawnParticles(at: playerNode.position, color: .systemRed, count: 12)
        showFloatingText("-\(Int(dmg))", at: CGPoint(x: playerNode.position.x, y: playerNode.position.y + 28), color: .systemRed, size: 15)
        syncHud()

        if hp <= 0 {
            faintedHeroIds.insert(heroId)
            party.remove(at: activePartyIndex)
            if !party.isEmpty {
                activePartyIndex = activePartyIndex % party.count
                let nextM = party[activePartyIndex]
                let pos = playerNode.position
                playerNode.removeFromParent()
                heroId = nextM.id
                heroEntry = PokemonRoster.shared.byId[heroId]
                kit = HeroKit.forPokemon(heroEntry)
                hp = nextM.hp
                maxHp = nextM.maxHp
                skillCharge = nextM.ult
                invuln = 1.25
                for b in enemyBullets { b.node.removeFromParent() }
                enemyBullets.removeAll()
                buildPlayerNode()
                playerNode.position = pos
                showFloatingText("GO, \(heroEntry?.name.uppercased() ?? "HERO")!", at: CGPoint(x: pos.x, y: pos.y + 38), color: .systemYellow, size: 15)
                syncHud()
                return
            }

            isRunning = false
            isPausedGame = true
            moveTouch = nil
            joyVector = .zero
            joyBaseNode.isHidden = true
            joyKnobNode.isHidden = true
            gameState?.hideBanner()
            gameState?.screen = .gameover
        }
    }

    private func spawnPickup(at pos: CGPoint, kind: String) {
        let isSummon = kind.hasPrefix("summon:")
        let col: UIColor = isSummon ? .systemRed : (kind == "heal" ? .systemGreen : (kind == "ult" ? .systemPink : .cyan))
        let ball = SKShapeNode(circleOfRadius: isSummon ? 12 : 9)
        ball.position = pos
        ball.fillColor = col
        ball.strokeColor = isSummon ? .systemYellow : .white
        ball.lineWidth = isSummon ? 2.4 : 1.6
        ball.glowWidth = isSummon ? 8 : 5
        ball.zPosition = 9
        entityNode.addChild(ball)
        pickups.append(PickupEntity(node: ball, kind: kind))
    }

    private func extendAllyIfActive() {
        guard let aNode = allyNode else { return }
        allyLife = min(24.0, allyLife + 3.5)
        allyMaxLife = max(allyMaxLife, allyLife)
        spawnShockwave(at: aNode.position, maxRadius: 55, color: .systemYellow, duration: 0.25)
        showFloatingText("+3.5s ALLY!", at: CGPoint(x: aNode.position.x, y: aNode.position.y + 30), color: .systemYellow, size: 12)
    }

    private func updatePickups(_ dt: Double) {
        let pPos = playerNode.position
        for i in stride(from: pickups.count - 1, through: 0, by: -1) {
            let pk = pickups[i]
            pk.life -= dt
            if pk.life <= 0 {
                pk.node.removeFromParent()
                pickups.remove(at: i)
                continue
            }
            let d = hypot(pPos.x - pk.node.position.x, pPos.y - pk.node.position.y)
            let dAlly: CGFloat = allyNode.map { hypot($0.position.x - pk.node.position.x, $0.position.y - pk.node.position.y) } ?? .greatestFiniteMagnitude
            if d < 95 && d > 1 {
                pk.node.position.x += ((pPos.x - pk.node.position.x) / d) * 200 * CGFloat(dt)
                pk.node.position.y += ((pPos.y - pk.node.position.y) / d) * 200 * CGFloat(dt)
            }
            let caught = d < 32 || (allyNode != nil && !pk.kind.hasPrefix("summon:") && dAlly < 32)
            if caught {
                HapticsAndSound.shared.playPickup()
                if pk.kind.hasPrefix("summon:"), let sid = Int(pk.kind.replacingOccurrences(of: "summon:", with: "")), let entry = PokemonRoster.shared.byId[sid] {
                    if !party.contains(where: { $0.id == sid }) {
                        let mKit = HeroKit.forPokemon(entry)
                        faintedHeroIds.remove(sid)
                        party.append((id: sid, hp: mKit.maxHp, maxHp: mKit.maxHp, ult: 35))
                        showFloatingText("CAPTURED \(entry.name.uppercased())!", at: pPos, color: .systemYellow, size: 14)
                    }
                } else if pk.kind == "heal" {
                    hp = min(maxHp, hp + 24)
                    showFloatingText("+24 HP", at: pPos, color: .systemGreen, size: 13)
                    extendAllyIfActive()
                } else if pk.kind == "ult" {
                    skillCharge = min(100, skillCharge + 24)
                    if secondSkill != nil { secondSkillCharge = min(100, secondSkillCharge + 24) }
                    showFloatingText("+24% MP", at: pPos, color: .systemPink, size: 13)
                    extendAllyIfActive()
                } else {
                    score += 150
                    gameState?.addPoints(150)
                    boostTimer = 5.0
                    showFloatingText("RARE CANDY!", at: pPos, color: .cyan, size: 13)
                    extendAllyIfActive()
                }
                pk.node.removeFromParent()
                pickups.remove(at: i)
                syncHud()
            }
        }
    }

    // MARK: - VFX Helpers

    private func spawnShockwave(at pos: CGPoint, maxRadius: CGFloat, color: UIColor, duration: Double) {
        let ring = SKShapeNode(circleOfRadius: 16)
        ring.position = pos
        ring.strokeColor = color
        ring.fillColor = .clear
        ring.lineWidth = 4
        ring.glowWidth = 8
        ring.zPosition = 22
        fxFrontNode.addChild(ring)
        let scale = maxRadius / 16.0
        ring.run(.sequence([.group([.scale(to: scale, duration: duration), .fadeOut(withDuration: duration)]), .removeFromParent()]))
    }

    private func spawnParticles(at pos: CGPoint, color: UIColor, count: Int) {
        for _ in 0..<count {
            let dot = SKShapeNode(circleOfRadius: CGFloat.random(in: 2...4.5))
            dot.position = pos
            dot.fillColor = color
            dot.strokeColor = .clear
            dot.zPosition = 20
            fxFrontNode.addChild(dot)
            let ang = CGFloat.random(in: 0...(.pi * 2))
            let dist = CGFloat.random(in: 22...78)
            dot.run(.sequence([.group([.moveBy(x: cos(ang) * dist, y: sin(ang) * dist, duration: 0.32), .fadeOut(withDuration: 0.32)]), .removeFromParent()]))
        }
    }

    private func showFloatingText(_ text: String, at pos: CGPoint, color: UIColor, size: CGFloat) {
        let lbl = SKLabelNode(fontNamed: "AvenirNext-Heavy")
        lbl.text = text
        lbl.fontSize = size
        lbl.fontColor = color
        lbl.position = pos
        lbl.zPosition = 30
        fxFrontNode.addChild(lbl)
        lbl.run(.sequence([.group([.moveBy(x: 0, y: 34, duration: 0.7), .fadeOut(withDuration: 0.7)]), .removeFromParent()]))
    }

    private func syncHud() {
        guard let gs = gameState else { return }
        if activePartyIndex < party.count {
            party[activePartyIndex] = (id: heroId, hp: hp, maxHp: maxHp, ult: skillCharge)
        }
        gs.activeHeroId = heroId
        gs.hp = Int(ceil(hp))
        gs.maxHp = Int(maxHp)
        gs.skillCharge = Int(skillCharge)
        gs.secondSkill = secondSkill
        gs.secondSkillCharge = Int(secondSkillCharge)
        gs.dashRatio = 1.0 - min(1.0, dashTimer / max(0.1, dashCooldown))
        gs.wave = wave
        gs.maxWaves = 19
        gs.remaining = enemies.count + spawnQueue.count
        gs.score = score
        gs.kills = kills
        gs.combo = combo
        gs.allyUnlocked = wave >= 10 && party.count > 1
        gs.allyActiveRemaining = allyNode != nil ? Int(ceil(allyLife)) : 0
        gs.allyCooldown = Int(ceil(allyCooldown))
        gs.allyReady = wave >= 10 && party.count > 1 && allyNode == nil && allyCooldown <= 0
        gs.party = party.enumerated().map { idx, m in
            let entry = PokemonRoster.shared.byId[m.id]
            let mKit = HeroKit.forPokemon(entry)
            return PartyHudMember(id: m.id, name: entry?.name ?? "Pokémon", hp: Int(ceil(m.hp)), maxHp: Int(m.maxHp), color: PokeTypes.color(for: mKit.attackType), active: idx == activePartyIndex)
        }
        if let b = activeBoss {
            gs.boss = BossHudInfo(name: b.entry.name.uppercased(), title: b.bossTitle, hp: max(0, Int(ceil(b.hp))), maxHp: Int(b.maxHp), color: Color(uiColor: b.bossColor))
        } else {
            gs.boss = nil
        }
    }
}
