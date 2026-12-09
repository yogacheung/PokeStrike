import SpriteKit
import SwiftUI

struct ContentView: View {
    @StateObject private var state = GameState()
    @State private var scene: ArenaScene = {
        let s = ArenaScene(size: UIScreen.main.bounds.size)
        s.scaleMode = .resizeFill
        return s
    }()

    var body: some View {
        ZStack {
            // 60 FPS Native SpriteKit Canvas
            SpriteView(scene: scene)
                .ignoresSafeArea()
                .onAppear {
                    scene.gameState = state
                    // Re-wire callbacks once attached
                    state.onStartRun = { id in scene.startRun(heroId: id) }
                    state.onDash = { scene.triggerDash() }
                    state.onSkill = { scene.triggerSpecialSkill() }
                    state.onApplyUpgrade = { upId in scene.applyUpgrade(id: upId) }
                    state.onSetPaused = { paused in scene.setPaused(paused) }
                    state.onContinueEndless = { scene.continueEndless() }
                    state.onQuitToMenu = { scene.quitToMenu() }
                }

            // Active Combat HUD + Thumb Controls
            if state.screen == .playing || state.screen == .paused || state.screen == .upgrade {
                activeHudOverlay
            }

            // Wave / Boss Announcement Banner
            if state.showBanner && state.screen == .playing {
                VStack(spacing: 3) {
                    Text(state.bannerTop)
                        .font(.system(size: 18, weight: .black))
                        .foregroundStyle(state.bannerColor)
                        .tracking(1.4)
                    Text(state.bannerSub)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(.white)
                }
                .padding(.horizontal, 22)
                .padding(.vertical, 10)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))
                .overlay(RoundedRectangle(cornerRadius: 14).stroke(state.bannerColor.opacity(0.8), lineWidth: 1.5))
                .position(x: UIScreen.main.bounds.width / 2, y: 155)
                .allowsHitTesting(false)
            }

            // Modals & Screens
            switch state.screen {
            case .menu:
                starterSelectOverlay
            case .upgrade:
                upgradeOverlay
            case .paused:
                pauseOverlay
            case .gameover:
                resultOverlay(isVictory: false)
            case .victory:
                resultOverlay(isVictory: true)
            case .playing:
                EmptyView()
            }
        }
        .preferredColorScheme(.dark)
    }

    // MARK: - Active iPhone HUD & Thumb Action Buttons

    private var activeHudOverlay: some View {
        VStack(spacing: 8) {
            // Top Bar (Safe-Area Aware)
            HStack(spacing: 10) {
                // Hero Portrait & HP
                HStack(spacing: 8) {
                    if let img = state.activeHero?.artworkUIImage {
                        Image(uiImage: img)
                            .resizable()
                            .scaledToFit()
                            .frame(width: 38, height: 38)
                            .background(Color.cyan.opacity(0.14), in: RoundedRectangle(cornerRadius: 10))
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(state.activeHero?.name.uppercased() ?? "HERO")
                                .font(.system(size: 11, weight: .black))
                            Spacer()
                            Text("\(state.hp)/\(state.maxHp)")
                                .font(.system(size: 10, weight: .bold).monospacedDigit())
                                .foregroundStyle(.secondary)
                        }
                        GeometryReader { geo in
                            ZStack(alignment: .leading) {
                                Capsule().fill(Color.black.opacity(0.7))
                                Capsule()
                                    .fill(LinearGradient(colors: [.green, .mint], startPoint: .leading, endPoint: .trailing))
                                    .frame(width: geo.size.width * CGFloat(max(0, min(1, Double(state.hp) / Double(max(1, state.maxHp))))))
                            }
                        }
                        .frame(height: 8)
                    }
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 7)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))
                .frame(maxWidth: .infinity)

                // Wave & Score
                VStack(spacing: 1) {
                    Text(state.wave > state.maxWaves ? "ENDLESS \(state.wave)" : "W\(state.wave)/\(state.maxWaves) · \(state.remaining)")
                        .font(.system(size: 10, weight: .black))
                        .foregroundStyle(.cyan)
                    Text("\(state.score)")
                        .font(.system(size: 16, weight: .black).monospacedDigit())
                        .foregroundStyle(.white)
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 7)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))

                // Pause Button
                Button {
                    state.onSetPaused?(true)
                } label: {
                    Image(systemName: "pause.fill")
                        .font(.system(size: 15, weight: .bold))
                        .foregroundStyle(.white)
                        .frame(width: 40, height: 40)
                        .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 12))
                }
            }
            .padding(.horizontal, 12)
            .padding(.top, 4)

            // Boss Health Bar
            if let boss = state.boss {
                VStack(spacing: 4) {
                    HStack {
                        Text(boss.name)
                            .font(.system(size: 12, weight: .black))
                        Text(boss.title)
                            .font(.system(size: 10, weight: .bold))
                            .foregroundStyle(.yellow)
                        Spacer()
                        Text("\(boss.hp)/\(boss.maxHp)")
                            .font(.system(size: 10, weight: .bold).monospacedDigit())
                            .foregroundStyle(.secondary)
                    }
                    GeometryReader { geo in
                        ZStack(alignment: .leading) {
                            Capsule().fill(Color.black.opacity(0.75))
                            Capsule()
                                .fill(boss.color)
                                .frame(width: geo.size.width * CGFloat(max(0, min(1, Double(boss.hp) / Double(max(1, boss.maxHp))))))
                        }
                    }
                    .frame(height: 8)
                }
                .padding(.horizontal, 12)
                .padding(.vertical, 8)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 12))
                .overlay(RoundedRectangle(cornerRadius: 12).stroke(boss.color.opacity(0.65), lineWidth: 1))
                .padding(.horizontal, 12)
            }

            Spacer()

            // Bottom-Right Thumb Controls (DASH + SPECIAL SKILL)
            HStack {
                Text("Drag to move · Auto-Aim")
                    .font(.system(size: 11, weight: .semibold))
                    .foregroundStyle(.white.opacity(0.45))
                    .padding(.leading, 16)
                    .padding(.bottom, 10)

                Spacer()

                HStack(spacing: 14) {
                    // DASH Button
                    Button {
                        state.onDash?()
                    } label: {
                        ZStack {
                            Circle()
                                .fill(Color.black.opacity(0.65))
                                .frame(width: 60, height: 60)
                            Circle()
                                .trim(from: 0, to: state.dashRatio)
                                .stroke(Color.cyan, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                                .rotationEffect(.degrees(-90))
                                .frame(width: 56, height: 56)
                            VStack(spacing: 1) {
                                Image(systemName: "wind")
                                    .font(.system(size: 16, weight: .bold))
                                Text("DASH")
                                    .font(.system(size: 9, weight: .black))
                            }
                            .foregroundStyle(state.dashRatio >= 0.99 ? .white : .gray)
                        }
                    }

                    // SPECIAL SKILL Button
                    let isReady = state.skillCharge >= 100
                    let accent = PokeTypes.color(for: state.activeKit.attackType)
                    Button {
                        state.onSkill?()
                    } label: {
                        ZStack {
                            Circle()
                                .fill(isReady ? accent.opacity(0.32) : Color.black.opacity(0.7))
                                .frame(width: 78, height: 78)
                                .shadow(color: isReady ? accent.opacity(0.8) : .clear, radius: 14)
                            Circle()
                                .stroke(Color.white.opacity(0.15), lineWidth: 5)
                                .frame(width: 72, height: 72)
                            Circle()
                                .trim(from: 0, to: Double(state.skillCharge) / 100.0)
                                .stroke(isReady ? Color.yellow : accent, style: StrokeStyle(lineWidth: 5, lineCap: .round))
                                .rotationEffect(.degrees(-90))
                                .frame(width: 72, height: 72)
                            VStack(spacing: 2) {
                                Text(state.activeKit.skillIcon)
                                    .font(.system(size: 22))
                                Text(isReady ? "SKILL!" : "\(state.skillCharge)%")
                                    .font(.system(size: 10, weight: .black).monospacedDigit())
                                    .foregroundStyle(isReady ? .yellow : .white)
                            }
                        }
                    }
                }
                .padding(.trailing, 18)
                .padding(.bottom, 12)
            }
        }
    }

    // MARK: - Starter Selection Screen (iPhone Optimized)

    private var starterSelectOverlay: some View {
        ZStack {
            LinearGradient(
                colors: [Color(red: 0.04, green: 0.07, blue: 0.16), Color(red: 0.02, green: 0.04, blue: 0.09)],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            VStack(spacing: 14) {
                // Header
                HStack(spacing: 12) {
                    ZStack {
                        Circle().fill(Color.white).frame(width: 38, height: 38)
                        Circle().trim(from: 0.5, to: 1.0).fill(Color.red).frame(width: 38, height: 38)
                        Rectangle().fill(Color.black).frame(width: 38, height: 4)
                        Circle().fill(Color.white).frame(width: 12, height: 12).overlay(Circle().stroke(Color.black, lineWidth: 3))
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text("IPHONE ELEMENTAL SHOOTER")
                            .font(.system(size: 10, weight: .black))
                            .foregroundStyle(.cyan)
                            .tracking(1.2)
                        Text("POKÉSTRIKE ARENA")
                            .font(.system(size: 22, weight: .black))
                            .foregroundStyle(.white)
                    }
                    Spacer()
                }
                .padding(.horizontal, 18)
                .padding(.top, 8)

                Text("Swipe to choose your Pokémon partner. Exploit 2× Super Effective matchups & charge your signature Special Skill!")
                    .font(.system(size: 13))
                    .foregroundStyle(.white.opacity(0.75))
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.horizontal, 18)

                // Horizontal Carousel of Real Pokémon Cards
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 14) {
                        ForEach(PokemonRoster.shared.heroes) { hero in
                            heroCard(hero)
                        }
                    }
                    .padding(.horizontal, 18)
                    .padding(.vertical, 6)
                }

                Spacer()

                // Launch CTA
                VStack(spacing: 8) {
                    Text("\(PokemonRoster.shared.all.count) Real Kanto Pokémon · Touch Joystick + Haptics")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.secondary)

                    Button {
                        state.onStartRun?(state.selectedHeroId)
                    } label: {
                        Text("ENTER ARENA WITH \(state.activeHero?.name.uppercased() ?? "PIKACHU")")
                            .font(.system(size: 15, weight: .black))
                            .tracking(1.0)
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 16)
                            .background(
                                LinearGradient(colors: [.red, .orange], startPoint: .leading, endPoint: .trailing),
                                in: RoundedRectangle(cornerRadius: 16)
                            )
                            .shadow(color: .orange.opacity(0.4), radius: 12, y: 4)
                    }
                    .padding(.horizontal, 18)
                }
                .padding(.bottom, 12)
            }
        }
    }

    private func heroCard(_ hero: PokemonEntry) -> some View {
        let kit = HeroKit.all[hero.id] ?? HeroKit.all[25]!
        let accent = PokeTypes.color(for: kit.attackType)
        let isSelected = state.selectedHeroId == hero.id

        return Button {
            withAnimation(.spring(response: 0.25)) {
                state.selectedHeroId = hero.id
            }
            HapticsAndSound.shared.playPickup()
        } label: {
            VStack(alignment: .leading, spacing: 8) {
                HStack {
                    Text(String(format: "#%03d", hero.id))
                        .font(.system(size: 11, weight: .bold).monospacedDigit())
                        .foregroundStyle(.secondary)
                    Spacer()
                    ForEach(hero.types, id: \.self) { t in
                        Text(t.uppercased())
                            .font(.system(size: 9, weight: .black))
                            .padding(.horizontal, 7)
                            .padding(.vertical, 3)
                            .background(PokeTypes.color(for: t), in: Capsule())
                            .foregroundStyle(.black)
                    }
                }

                ZStack {
                    RoundedRectangle(cornerRadius: 14)
                        .fill(accent.opacity(0.12))
                        .frame(height: 118)
                    if let img = hero.artworkUIImage {
                        Image(uiImage: img)
                            .resizable()
                            .scaledToFit()
                            .frame(width: 108, height: 108)
                            .shadow(color: .black.opacity(0.45), radius: 8, y: 4)
                    }
                }

                Text(hero.name)
                    .font(.system(size: 20, weight: .black))
                    .foregroundStyle(.white)

                Text(kit.title.uppercased())
                    .font(.system(size: 11, weight: .bold))
                    .foregroundStyle(accent)

                VStack(alignment: .leading, spacing: 2) {
                    Text(kit.weaponName)
                        .font(.system(size: 12, weight: .bold))
                        .foregroundStyle(.white)
                    Text(kit.weaponDesc)
                        .font(.system(size: 11))
                        .foregroundStyle(.white.opacity(0.7))
                        .lineLimit(2)
                }

                VStack(alignment: .leading, spacing: 2) {
                    Text("\(kit.skillIcon) SPECIAL: \(kit.skillName)")
                        .font(.system(size: 10, weight: .black))
                        .foregroundStyle(accent)
                    Text(kit.skillDesc)
                        .font(.system(size: 10.5))
                        .foregroundStyle(.white.opacity(0.85))
                        .lineLimit(2)
                }
                .padding(8)
                .frame(maxWidth: .infinity, alignment: .leading)
                .background(Color.black.opacity(0.45), in: RoundedRectangle(cornerRadius: 10))
                .overlay(RoundedRectangle(cornerRadius: 10).stroke(accent.opacity(0.35), lineWidth: 1))

                // Real PokéAPI Stat Bars
                VStack(spacing: 4) {
                    statBar(label: "HP", value: kit.maxHp / 170.0, color: .green)
                    statBar(label: "PWR", value: Double(max(hero.stats.attack, hero.stats.spAttack)) / 135.0, color: accent)
                    statBar(label: "SPD", value: Double(hero.stats.speed) / 135.0, color: .cyan)
                }
            }
            .padding(14)
            .frame(width: 256)
            .background(Color(red: 0.08, green: 0.11, blue: 0.21), in: RoundedRectangle(cornerRadius: 20))
            .overlay(
                RoundedRectangle(cornerRadius: 20)
                    .stroke(isSelected ? accent : Color.white.opacity(0.12), lineWidth: isSelected ? 2.5 : 1)
            )
            .shadow(color: isSelected ? accent.opacity(0.35) : .clear, radius: 14)
        }
        .buttonStyle(.plain)
    }

    private func statBar(label: String, value: Double, color: Color) -> some View {
        HStack(spacing: 6) {
            Text(label)
                .font(.system(size: 9, weight: .bold))
                .foregroundStyle(.secondary)
                .frame(width: 26, alignment: .leading)
            GeometryReader { geo in
                ZStack(alignment: .leading) {
                    Capsule().fill(Color.black.opacity(0.7))
                    Capsule().fill(color).frame(width: geo.size.width * CGFloat(max(0.05, min(1, value))))
                }
            }
            .frame(height: 5)
        }
    }

    // MARK: - Modals

    private var upgradeOverlay: some View {
        ZStack {
            Color.black.opacity(0.75).ignoresSafeArea()
            VStack(spacing: 14) {
                Text("WAVE \(state.wave) CLEARED")
                    .font(.system(size: 11, weight: .black))
                    .foregroundStyle(.cyan)
                    .tracking(1.4)
                Text("Choose a Poké-Item")
                    .font(.system(size: 22, weight: .black))

                ForEach(state.upgradeChoices) { up in
                    Button {
                        state.onApplyUpgrade?(up.id)
                    } label: {
                        VStack(alignment: .leading, spacing: 5) {
                            Text(up.badge)
                                .font(.system(size: 9, weight: .black))
                                .padding(.horizontal, 8)
                                .padding(.vertical, 3)
                                .background(up.color, in: Capsule())
                                .foregroundStyle(.black)
                            Text(up.name)
                                .font(.system(size: 17, weight: .black))
                                .foregroundStyle(.white)
                            Text(up.desc)
                                .font(.system(size: 12))
                                .foregroundStyle(.white.opacity(0.78))
                        }
                        .padding(14)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(Color(red: 0.09, green: 0.13, blue: 0.24), in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(up.color.opacity(0.6), lineWidth: 1.5))
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(22)
            .background(Color(red: 0.06, green: 0.09, blue: 0.18), in: RoundedRectangle(cornerRadius: 22))
            .padding(.horizontal, 20)
        }
    }

    private var pauseOverlay: some View {
        ZStack {
            Color.black.opacity(0.75).ignoresSafeArea()
            VStack(spacing: 14) {
                Text("PAUSED")
                    .font(.system(size: 11, weight: .black))
                    .foregroundStyle(.cyan)
                    .tracking(1.5)
                Text("Arena Settings")
                    .font(.system(size: 22, weight: .black))

                Toggle("Haptic Feedback", isOn: $state.hapticsEnabled)
                Toggle("Screen Shake", isOn: $state.screenShake)
                Toggle("Mute Sound", isOn: $state.muted)

                Button("RESUME") { state.onSetPaused?(false) }
                    .font(.system(size: 14, weight: .black))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 13)
                    .background(LinearGradient(colors: [.red, .orange], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 12))
                    .foregroundStyle(.white)

                Button("RESTART") { state.onStartRun?(state.selectedHeroId) }
                    .font(.system(size: 13, weight: .bold))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
                    .background(Color.white.opacity(0.1), in: RoundedRectangle(cornerRadius: 12))
                    .foregroundStyle(.white)

                Button("CHANGE POKÉMON") { state.onQuitToMenu?() }
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(.secondary)
                    .padding(.top, 2)
            }
            .padding(24)
            .background(Color(red: 0.07, green: 0.10, blue: 0.19), in: RoundedRectangle(cornerRadius: 22))
            .padding(.horizontal, 26)
        }
    }

    private func resultOverlay(isVictory: Bool) -> some View {
        ZStack {
            Color.black.opacity(0.8).ignoresSafeArea()
            VStack(spacing: 14) {
                Text(isVictory ? "KANTO CHAMPION" : "ARENA DEFEAT")
                    .font(.system(size: 11, weight: .black))
                    .padding(.horizontal, 12)
                    .padding(.vertical, 5)
                    .background((isVictory ? Color.yellow : Color.red).opacity(0.22), in: Capsule())
                    .foregroundStyle(isVictory ? .yellow : .red)

                Text(isVictory ? "Mewtwo Defeated!" : "\(state.activeHero?.name ?? "Hero") Fainted")
                    .font(.system(size: 23, weight: .black))

                HStack(spacing: 12) {
                    resultStat("SCORE", "\(state.score)")
                    resultStat("DEFEATED", "\(state.kills)")
                    resultStat("WAVE", "\(state.wave)")
                }

                if isVictory {
                    Button("CONTINUE ENDLESS") { state.onContinueEndless?() }
                        .font(.system(size: 14, weight: .black))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 13)
                        .background(LinearGradient(colors: [.purple, .pink], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 12))
                        .foregroundStyle(.white)
                }

                Button("PLAY AGAIN") { state.onStartRun?(state.selectedHeroId) }
                    .font(.system(size: 14, weight: .black))
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 13)
                    .background(LinearGradient(colors: [.red, .orange], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 12))
                    .foregroundStyle(.white)

                Button("STARTER SELECT") { state.onQuitToMenu?() }
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(.secondary)
            }
            .padding(24)
            .background(Color(red: 0.07, green: 0.10, blue: 0.19), in: RoundedRectangle(cornerRadius: 22))
            .padding(.horizontal, 24)
        }
    }

    private func resultStat(_ label: String, _ value: String) -> some View {
        VStack(spacing: 3) {
            Text(label).font(.system(size: 9, weight: .bold)).foregroundStyle(.secondary)
            Text(value).font(.system(size: 18, weight: .black).monospacedDigit())
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 10)
        .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 12))
    }
}
