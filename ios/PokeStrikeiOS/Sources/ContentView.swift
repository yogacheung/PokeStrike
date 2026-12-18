import SpriteKit
import SwiftUI

struct PokemonArtworkView: View {
    let entry: PokemonEntry
    let size: CGFloat

    var body: some View {
        if let img = entry.artworkUIImage {
            Image(uiImage: img)
                .resizable()
                .scaledToFit()
                .frame(width: size, height: size)
        } else if let url = entry.artworkURL {
            AsyncImage(url: url) { phase in
                switch phase {
                case .success(let img):
                    img.resizable().scaledToFit().frame(width: size, height: size)
                default:
                    ProgressView().frame(width: size, height: size)
                }
            }
        } else {
            Image(systemName: "sparkles")
                .font(.system(size: size * 0.45))
                .frame(width: size, height: size)
        }
    }
}

struct ContentView: View {
    @StateObject private var state = GameState()
    @State private var scene: ArenaScene = {
        let s = ArenaScene(size: UIScreen.main.bounds.size)
        s.scaleMode = .resizeFill
        return s
    }()

    // Pokédex browsing & pagination
    @State private var filterMode: String = "unlocked" // unlocked | all
    @State private var searchText: String = ""
    @State private var currentPage: Int = 1
    private let pageSize: Int = 5

    // Christmas Gift Box animation state
    @State private var giftOpened: Bool = false

    private var filteredPokemon: [PokemonEntry] {
        let q = searchText.trimmingCharacters(in: .whitespacesAndNewlines).lowercased()
        return PokemonRoster.shared.all.filter { p in
            if filterMode == "unlocked" && !state.unlockedIds.contains(p.id) { return false }
            if q.isEmpty { return true }
            return p.name.lowercased().contains(q)
                || "\(p.id)" == q.replacingOccurrences(of: "#", with: "")
                || p.types.contains { $0.lowercased().contains(q) }
        }
    }

    var body: some View {
        ZStack {
            // 60 FPS Native SpriteKit Christmas Arena
            SpriteView(scene: scene)
                .ignoresSafeArea()
                .onAppear {
                    scene.gameState = state
                    state.onStartRun = { id in scene.startRun(heroId: id) }
                    state.onDash = { scene.triggerDash() }
                    state.onSkill = { scene.triggerSpecialSkill() }
                    state.onSkill2 = { scene.triggerSecondSkill() }
                    state.onSwitchPokemon = { idx in scene.switchPokemon(to: idx) }
                    state.onSummonAlly = { scene.triggerSummonAlly() }
                    state.onApplyUpgrade = { upId in scene.applyUpgrade(id: upId) }
                    state.onLearnSecondSkill = { skId in scene.learnSecondSkill(id: skId) }
                    state.onSetPaused = { paused in scene.setPaused(paused) }
                    state.onContinueEndless = { scene.continueEndless() }
                    state.onQuitToMenu = { scene.quitToMenu() }
                }

            // Active Combat HUD + Thumb Controls
            if state.screen == .playing || state.screen == .paused || state.screen == .upgrade || state.screen == .learnSkill2 {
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
            case .learnSkill2:
                learnSecondSkillOverlay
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
        .onChange(of: state.screen) { _, newScreen in
            if newScreen == .victory {
                giftOpened = false
                DispatchQueue.main.asyncAfter(deadline: .now() + 0.85) {
                    withAnimation(.spring(response: 0.65, dampingFraction: 0.72)) {
                        giftOpened = true
                    }
                    HapticsAndSound.shared.playGiftFanfare()
                }
            }
        }
    }

    // MARK: - Active iPhone HUD & Thumb Action Buttons

    private var activeHudOverlay: some View {
        VStack(spacing: 8) {
            // Top Bar (Safe-Area Aware)
            HStack(spacing: 10) {
                HStack(spacing: 8) {
                    if let hero = state.activeHero {
                        PokemonArtworkView(entry: hero, size: 36)
                            .background(Color.green.opacity(0.16), in: RoundedRectangle(cornerRadius: 10))
                    }
                    VStack(alignment: .leading, spacing: 4) {
                        HStack {
                            Text(state.activeHero?.name.uppercased() ?? "HERO")
                                .font(.system(size: 11, weight: .black))
                                .lineLimit(1)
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

                VStack(spacing: 1) {
                    Text(state.wave > state.maxWaves ? "ENDLESS \(state.wave)" : "W\(state.wave)/\(state.maxWaves) · \(state.remaining)")
                        .font(.system(size: 10, weight: .black))
                        .foregroundStyle(.yellow)
                    Text("\(state.score)")
                        .font(.system(size: 16, weight: .black).monospacedDigit())
                        .foregroundStyle(.white)
                }
                .padding(.horizontal, 10)
                .padding(.vertical, 7)
                .background(.ultraThinMaterial, in: RoundedRectangle(cornerRadius: 14))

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

            if let boss = state.boss {
                VStack(spacing: 4) {
                    HStack {
                        Text(boss.name).font(.system(size: 12, weight: .black))
                        Text(boss.title).font(.system(size: 10, weight: .bold)).foregroundStyle(.yellow)
                        Spacer()
                        Text("\(boss.hp)/\(boss.maxHp)").font(.system(size: 10, weight: .bold).monospacedDigit()).foregroundStyle(.secondary)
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

            // Bottom Controls: Left Party Switch & Ally | Right Dash + Skill 2 + Skill 1
            HStack(alignment: .bottom) {
                VStack(alignment: .leading, spacing: 8) {
                    if state.allyUnlocked {
                        Button {
                            state.onSummonAlly?()
                        } label: {
                            Text(state.allyActiveRemaining > 0 ? "🤝 \(state.allyActiveRemaining)s" : (state.allyCooldown > 0 ? "CD \(state.allyCooldown)s" : "🤝 ALLY"))
                                .font(.system(size: 11, weight: .black))
                                .padding(.horizontal, 12)
                                .padding(.vertical, 8)
                                .background(state.allyReady ? Color.yellow.opacity(0.28) : Color.black.opacity(0.65), in: Capsule())
                                .overlay(Capsule().stroke(state.allyReady ? Color.yellow : Color.white.opacity(0.25), lineWidth: 1.5))
                                .foregroundStyle(state.allyReady ? .yellow : .white)
                        }
                    }

                    if state.party.count > 1 {
                        Button {
                            state.onSwitchPokemon?(nil)
                        } label: {
                            HStack(spacing: 6) {
                                Text("SWITCH")
                                    .font(.system(size: 10, weight: .black))
                                    .foregroundStyle(.cyan)
                                Text("(\(state.party.count))")
                                    .font(.system(size: 10, weight: .bold))
                                    .foregroundStyle(.white.opacity(0.8))
                            }
                            .padding(.horizontal, 12)
                            .padding(.vertical, 9)
                            .background(.ultraThinMaterial, in: Capsule())
                            .overlay(Capsule().stroke(Color.cyan.opacity(0.55), lineWidth: 1.2))
                        }
                    }
                }
                .padding(.leading, 14)
                .padding(.bottom, 12)

                Spacer()

                VStack(alignment: .trailing, spacing: 10) {
                    // DASH Button
                    Button {
                        state.onDash?()
                    } label: {
                        ZStack {
                            Circle().fill(Color.black.opacity(0.68)).frame(width: 56, height: 56)
                            Circle()
                                .trim(from: 0, to: state.dashRatio)
                                .stroke(Color.cyan, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                                .rotationEffect(.degrees(-90))
                                .frame(width: 52, height: 52)
                            VStack(spacing: 1) {
                                Image(systemName: "wind").font(.system(size: 15, weight: .bold))
                                Text("DASH").font(.system(size: 8.5, weight: .black))
                            }
                            .foregroundStyle(state.dashRatio >= 0.99 ? .white : .gray)
                        }
                    }

                    HStack(spacing: 10) {
                        // Level 10+ Second Skill Button
                        if let sk2 = state.secondSkill {
                            let ready2 = state.secondSkillCharge >= 100
                            Button {
                                state.onSkill2?()
                            } label: {
                                ZStack {
                                    Circle().fill(ready2 ? sk2.color.opacity(0.32) : Color.black.opacity(0.72)).frame(width: 62, height: 62)
                                    Circle().stroke(Color.white.opacity(0.15), lineWidth: 4).frame(width: 58, height: 58)
                                    Circle()
                                        .trim(from: 0, to: Double(state.secondSkillCharge) / 100.0)
                                        .stroke(ready2 ? Color.yellow : sk2.color, style: StrokeStyle(lineWidth: 4, lineCap: .round))
                                        .rotationEffect(.degrees(-90))
                                        .frame(width: 58, height: 58)
                                    VStack(spacing: 1) {
                                        Text(sk2.icon).font(.system(size: 18))
                                        Text(ready2 ? "GO!" : "\(state.secondSkillCharge)%")
                                            .font(.system(size: 9, weight: .black).monospacedDigit())
                                            .foregroundStyle(ready2 ? .yellow : .white)
                                    }
                                }
                            }
                        }

                        // Primary Special Skill Button
                        let isReady = state.skillCharge >= 100
                        let accent = PokeTypes.color(for: state.activeKit.attackType)
                        Button {
                            state.onSkill?()
                        } label: {
                            ZStack {
                                Circle()
                                    .fill(isReady ? accent.opacity(0.34) : Color.black.opacity(0.72))
                                    .frame(width: 74, height: 74)
                                    .shadow(color: isReady ? accent.opacity(0.8) : .clear, radius: 14)
                                Circle().stroke(Color.white.opacity(0.15), lineWidth: 5).frame(width: 68, height: 68)
                                Circle()
                                    .trim(from: 0, to: Double(state.skillCharge) / 100.0)
                                    .stroke(isReady ? Color.yellow : accent, style: StrokeStyle(lineWidth: 5, lineCap: .round))
                                    .rotationEffect(.degrees(-90))
                                    .frame(width: 68, height: 68)
                                VStack(spacing: 2) {
                                    Text(state.activeKit.skillIcon).font(.system(size: 21))
                                    Text(isReady ? "SKILL!" : "\(state.skillCharge)%")
                                        .font(.system(size: 10, weight: .black).monospacedDigit())
                                        .foregroundStyle(isReady ? .yellow : .white)
                                }
                            }
                        }
                    }
                }
                .padding(.trailing, 16)
                .padding(.bottom, 12)
            }
        }
    }

    // MARK: - Christmas Special Starter Select & 1,025 Pokédex Shop

    private var starterSelectOverlay: some View {
        let list = filteredPokemon
        let totalPages = max(1, Int(ceil(Double(list.count) / Double(pageSize))))
        let safePage = max(1, min(currentPage, totalPages))
        let start = (safePage - 1) * pageSize
        let end = min(list.count, start + pageSize)
        let pageItems = start < end ? Array(list[start..<end]) : []

        return ZStack {
            LinearGradient(
                colors: [Color(red: 0.05, green: 0.14, blue: 0.13), Color(red: 0.03, green: 0.06, blue: 0.12)],
                startPoint: .top,
                endPoint: .bottom
            )
            .ignoresSafeArea()

            VStack(spacing: 10) {
                // Festive Christmas Header
                HStack(spacing: 12) {
                    ZStack {
                        Circle().fill(Color.white).frame(width: 38, height: 38)
                        Circle().trim(from: 0.5, to: 1.0).fill(Color.red).frame(width: 38, height: 38)
                        Rectangle().fill(Color.black).frame(width: 38, height: 4)
                        Circle().fill(Color.white).frame(width: 12, height: 12).overlay(Circle().stroke(Color.black, lineWidth: 3))
                    }
                    VStack(alignment: .leading, spacing: 2) {
                        Text("❄️ CHRISTMAS SPECIAL · IPHONE")
                            .font(.system(size: 10, weight: .black))
                            .foregroundStyle(.yellow)
                            .tracking(1.1)
                        Text("🎄 POKÉSTRIKE ARENA")
                            .font(.system(size: 21, weight: .black))
                            .foregroundStyle(.white)
                    }
                    Spacer()
                    Text("⭐ \(state.pokePoints)")
                        .font(.system(size: 12, weight: .black).monospacedDigit())
                        .padding(.horizontal, 10)
                        .padding(.vertical, 6)
                        .background(Color.yellow.opacity(0.18), in: Capsule())
                        .overlay(Capsule().stroke(Color.yellow.opacity(0.55), lineWidth: 1))
                        .foregroundStyle(.yellow)
                }
                .padding(.horizontal, 16)
                .padding(.top, 6)

                // Filter & Search Bar
                HStack(spacing: 8) {
                    Button {
                        filterMode = "unlocked"; currentPage = 1
                    } label: {
                        Text("Unlocked (\(state.unlockedIds.count))")
                            .font(.system(size: 11, weight: .black))
                            .padding(.horizontal, 10).padding(.vertical, 6)
                            .background(filterMode == "unlocked" ? Color.cyan.opacity(0.25) : Color.white.opacity(0.08), in: Capsule())
                            .foregroundStyle(.white)
                    }
                    Button {
                        filterMode = "all"; currentPage = 1
                    } label: {
                        Text("All \(PokemonRoster.shared.all.count)")
                            .font(.system(size: 11, weight: .black))
                            .padding(.horizontal, 10).padding(.vertical, 6)
                            .background(filterMode == "all" ? Color.cyan.opacity(0.25) : Color.white.opacity(0.08), in: Capsule())
                            .foregroundStyle(.white)
                    }
                    TextField("Search # or name…", text: $searchText)
                        .font(.system(size: 12))
                        .padding(.horizontal, 10).padding(.vertical, 6)
                        .background(Color.black.opacity(0.45), in: RoundedRectangle(cornerRadius: 10))
                        .onChange(of: searchText) { _, val in
                            if !val.isEmpty { filterMode = "all" }
                            currentPage = 1
                        }
                }
                .padding(.horizontal, 16)

                // Horizontal Carousel for Current Page
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 14) {
                        ForEach(pageItems) { hero in
                            heroCard(hero)
                        }
                    }
                    .padding(.horizontal, 16)
                    .padding(.vertical, 4)
                }

                // Multi-Page Controls
                if totalPages > 1 {
                    HStack(spacing: 14) {
                        Button("‹ Prev") { currentPage = max(1, safePage - 1) }
                            .disabled(safePage <= 1)
                            .font(.system(size: 12, weight: .bold))
                        Text("Page \(safePage) / \(totalPages)")
                            .font(.system(size: 12, weight: .bold).monospacedDigit())
                            .foregroundStyle(.secondary)
                        Button("Next ›") { currentPage = min(totalPages, safePage + 1) }
                            .disabled(safePage >= totalPages)
                            .font(.system(size: 12, weight: .bold))
                    }
                    .foregroundStyle(.white)
                }

                Spacer(minLength: 4)

                // Launch CTA + Built by Jethro Cheung Credit
                VStack(spacing: 8) {
                    Button {
                        state.onStartRun?(state.selectedHeroId)
                    } label: {
                        Text("🎄 ENTER ARENA · \(state.activeHero?.name.uppercased() ?? "PIKACHU")")
                            .font(.system(size: 15, weight: .black))
                            .tracking(0.8)
                            .foregroundStyle(.white)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 15)
                            .background(
                                LinearGradient(colors: [.red, .orange], startPoint: .leading, endPoint: .trailing),
                                in: RoundedRectangle(cornerRadius: 16)
                            )
                            .shadow(color: .red.opacity(0.45), radius: 12, y: 4)
                    }
                    .padding(.horizontal, 16)

                    Text("Built by Jethro Cheung · 19 Waves · Christmas Special")
                        .font(.system(size: 11, weight: .semibold))
                        .foregroundStyle(.yellow.opacity(0.85))
                }
                .padding(.bottom, 10)
            }
        }
    }

    private func heroCard(_ hero: PokemonEntry) -> some View {
        let kit = HeroKit.forPokemon(hero)
        let accent = PokeTypes.color(for: kit.attackType)
        let isUnlocked = state.unlockedIds.contains(hero.id)
        let isSelected = isUnlocked && state.selectedHeroId == hero.id

        return VStack(alignment: .leading, spacing: 7) {
            HStack {
                Text(String(format: "#%03d", hero.id))
                    .font(.system(size: 11, weight: .bold).monospacedDigit())
                    .foregroundStyle(.secondary)
                Spacer()
                ForEach(hero.types, id: \.self) { t in
                    Text(t.uppercased())
                        .font(.system(size: 9, weight: .black))
                        .padding(.horizontal, 7).padding(.vertical, 3)
                        .background(PokeTypes.color(for: t), in: Capsule())
                        .foregroundStyle(.black)
                }
            }

            ZStack {
                RoundedRectangle(cornerRadius: 14)
                    .fill(accent.opacity(0.12))
                    .frame(height: 110)
                PokemonArtworkView(entry: hero, size: 100)
                    .opacity(isUnlocked ? 1 : 0.65)
                if !isUnlocked {
                    Text("🔒 LOCKED")
                        .font(.system(size: 9, weight: .black))
                        .padding(.horizontal, 7).padding(.vertical, 3)
                        .background(Color.black.opacity(0.8), in: Capsule())
                        .foregroundStyle(.yellow)
                        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topTrailing)
                        .padding(6)
                }
            }

            Text(hero.name)
                .font(.system(size: 19, weight: .black))
                .foregroundStyle(.white)
                .lineLimit(1)

            Text(kit.title.uppercased())
                .font(.system(size: 10.5, weight: .bold))
                .foregroundStyle(accent)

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

            VStack(spacing: 4) {
                statBar(label: "HP", value: kit.maxHp / 170.0, color: .green)
                statBar(label: "PWR", value: Double(max(hero.stats.attack, hero.stats.spAttack)) / 140.0, color: accent)
                statBar(label: "SPD", value: Double(hero.stats.speed) / 140.0, color: .cyan)
            }

            if !isUnlocked {
                Button {
                    _ = state.unlockPokemon(hero)
                } label: {
                    Text("UNLOCK · ⭐ \(hero.unlockCost) PTS")
                        .font(.system(size: 11, weight: .black))
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 8)
                        .background(state.pokePoints >= hero.unlockCost ? Color.yellow : Color.gray.opacity(0.35), in: RoundedRectangle(cornerRadius: 10))
                        .foregroundStyle(state.pokePoints >= hero.unlockCost ? .black : .secondary)
                }
                .disabled(state.pokePoints < hero.unlockCost)
            }
        }
        .padding(14)
        .frame(width: 248)
        .background(Color(red: 0.07, green: 0.12, blue: 0.20), in: RoundedRectangle(cornerRadius: 20))
        .overlay(
            RoundedRectangle(cornerRadius: 20)
                .stroke(isSelected ? accent : Color.white.opacity(0.14), lineWidth: isSelected ? 2.5 : 1)
        )
        .onTapGesture {
            if isUnlocked {
                withAnimation(.spring(response: 0.25)) {
                    state.selectedHeroId = hero.id
                }
                HapticsAndSound.shared.playPickup()
            }
        }
    }

    private func statBar(label: String, value: Double, color: Color) -> some View {
        HStack(spacing: 6) {
            Text(label).font(.system(size: 9, weight: .bold)).foregroundStyle(.secondary).frame(width: 26, alignment: .leading)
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
                    .font(.system(size: 11, weight: .black)).foregroundStyle(.cyan).tracking(1.4)
                Text("Choose a Poké-Item").font(.system(size: 22, weight: .black))

                ForEach(state.upgradeChoices) { up in
                    Button {
                        state.onApplyUpgrade?(up.id)
                    } label: {
                        VStack(alignment: .leading, spacing: 5) {
                            Text(up.badge).font(.system(size: 9, weight: .black))
                                .padding(.horizontal, 8).padding(.vertical, 3)
                                .background(up.color, in: Capsule()).foregroundStyle(.black)
                            Text(up.name).font(.system(size: 17, weight: .black)).foregroundStyle(.white)
                            Text(up.desc).font(.system(size: 12)).foregroundStyle(.white.opacity(0.78))
                        }
                        .padding(14).frame(maxWidth: .infinity, alignment: .leading)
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

    private var learnSecondSkillOverlay: some View {
        ZStack {
            Color.black.opacity(0.78).ignoresSafeArea()
            VStack(spacing: 14) {
                Text("🎄 LEVEL 10 MILESTONE!")
                    .font(.system(size: 11, weight: .black)).foregroundStyle(.yellow).tracking(1.4)
                Text("Learn Your Second Skill").font(.system(size: 22, weight: .black))

                ForEach(state.secondSkillChoices) { sk in
                    Button {
                        state.onLearnSecondSkill?(sk.id)
                    } label: {
                        VStack(alignment: .leading, spacing: 5) {
                            Text(sk.badge).font(.system(size: 9, weight: .black))
                                .padding(.horizontal, 8).padding(.vertical, 3)
                                .background(sk.color, in: Capsule()).foregroundStyle(.black)
                            Text("\(sk.icon) \(sk.name)").font(.system(size: 17, weight: .black)).foregroundStyle(.white)
                            Text(sk.desc).font(.system(size: 12)).foregroundStyle(.white.opacity(0.8))
                        }
                        .padding(14).frame(maxWidth: .infinity, alignment: .leading)
                        .background(Color(red: 0.09, green: 0.15, blue: 0.24), in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(sk.color.opacity(0.65), lineWidth: 1.5))
                    }
                    .buttonStyle(.plain)
                }
            }
            .padding(22)
            .background(Color(red: 0.06, green: 0.10, blue: 0.18), in: RoundedRectangle(cornerRadius: 22))
            .padding(.horizontal, 20)
        }
    }

    private var pauseOverlay: some View {
        ZStack {
            Color.black.opacity(0.75).ignoresSafeArea()
            VStack(spacing: 14) {
                Text("PAUSED").font(.system(size: 11, weight: .black)).foregroundStyle(.cyan).tracking(1.5)
                Text("Arena Settings").font(.system(size: 22, weight: .black))

                HStack {
                    Text("Gift For:")
                        .font(.system(size: 14, weight: .semibold))
                    TextField("Receiver Name", text: $state.receiverName)
                        .textFieldStyle(.roundedBorder)
                        .onChange(of: state.receiverName) { _, _ in state.saveProgress() }
                }

                Toggle("Haptic Feedback", isOn: $state.hapticsEnabled)
                Toggle("Screen Shake", isOn: $state.screenShake)
                Toggle("Mute Sound", isOn: $state.muted)

                Button("RESUME") { state.onSetPaused?(false) }
                    .font(.system(size: 14, weight: .black))
                    .frame(maxWidth: .infinity).padding(.vertical, 13)
                    .background(LinearGradient(colors: [.red, .orange], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 12))
                    .foregroundStyle(.white)

                Button("RESTART") { state.onStartRun?(state.selectedHeroId) }
                    .font(.system(size: 13, weight: .bold))
                    .frame(maxWidth: .infinity).padding(.vertical, 12)
                    .background(Color.white.opacity(0.1), in: RoundedRectangle(cornerRadius: 12))
                    .foregroundStyle(.white)

                Button("CHANGE POKÉMON") { state.onQuitToMenu?() }
                    .font(.system(size: 13, weight: .semibold))
                    .foregroundStyle(.secondary)
            }
            .padding(24)
            .background(Color(red: 0.07, green: 0.10, blue: 0.19), in: RoundedRectangle(cornerRadius: 22))
            .padding(.horizontal, 26)
        }
    }

    // MARK: - 3-Tier Christmas Ending Modal

    private func resultOverlay(isVictory: Bool) -> some View {
        let toName = state.receiverName.trimmingCharacters(in: .whitespaces).isEmpty ? "Friend" : state.receiverName

        return ZStack {
            Color.black.opacity(0.82).ignoresSafeArea()
            VStack(spacing: 14) {
                if isVictory {
                    Text("🎄 CHRISTMAS CHAMPION")
                        .font(.system(size: 11, weight: .black))
                        .padding(.horizontal, 12).padding(.vertical, 5)
                        .background(Color.yellow.opacity(0.22), in: Capsule())
                        .foregroundStyle(.yellow)
                    Text("Arceus Defeated!").font(.system(size: 22, weight: .black))

                    // Animated Christmas Gift Box Opening
                    ZStack {
                        // Greeting Card rising from Gift Box
                        VStack(spacing: 6) {
                            Text("🎄 MERRY CHRISTMAS 🎄")
                                .font(.system(size: 12, weight: .black))
                                .foregroundStyle(.red)
                            Text("To: \(toName)")
                                .font(.system(size: 16, weight: .black))
                                .foregroundStyle(.black)
                            Text("From: Jethro Cheung")
                                .font(.system(size: 15, weight: .bold))
                                .foregroundStyle(.brown)
                        }
                        .padding(14)
                        .frame(maxWidth: .infinity)
                        .background(Color(red: 1, green: 0.96, blue: 0.85), in: RoundedRectangle(cornerRadius: 14))
                        .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.orange, lineWidth: 2))
                        .scaleEffect(giftOpened ? 1.0 : 0.3)
                        .opacity(giftOpened ? 1.0 : 0.0)
                        .offset(y: giftOpened ? -22 : 24)

                        // Gift Box Base + Animated Lid
                        VStack(spacing: 0) {
                            RoundedRectangle(cornerRadius: 5)
                                .fill(Color.red)
                                .frame(width: 84, height: 18)
                                .overlay(Rectangle().fill(Color.yellow).frame(width: 14))
                                .rotationEffect(.degrees(giftOpened ? -36 : 0), anchor: .bottomLeading)
                                .offset(x: giftOpened ? -16 : 0, y: giftOpened ? -30 : 0)
                                .opacity(giftOpened ? 0.25 : 1)
                            RoundedRectangle(cornerRadius: 7)
                                .fill(Color(red: 0.78, green: 0.12, blue: 0.12))
                                .frame(width: 76, height: 52)
                                .overlay(Rectangle().fill(Color.yellow).frame(width: 14))
                                .overlay(Rectangle().fill(Color.yellow).frame(height: 11))
                        }
                        .offset(y: giftOpened ? 42 : 0)
                    }
                    .frame(height: 150)
                    .onTapGesture {
                        withAnimation(.spring(response: 0.6, dampingFraction: 0.72)) { giftOpened = true }
                    }
                } else if state.wave >= 10 {
                    // Condition 2: Level 10+ Milestone Defeat
                    Text("🎄 LEVEL 10+ MILESTONE")
                        .font(.system(size: 11, weight: .black))
                        .padding(.horizontal, 12).padding(.vertical, 5)
                        .background(Color.green.opacity(0.22), in: Capsule())
                        .foregroundStyle(.green)
                    Text("Reached Wave \(state.wave)!").font(.system(size: 22, weight: .black))
                    VStack(spacing: 6) {
                        Text("🎄 Merry Christmas, \(toName)! 🎄").font(.system(size: 15, weight: .black)).foregroundStyle(.yellow)
                        Text("Awesome run reaching Level \(state.wave)! Beat the Final Boss on Level 19 to open your Christmas Gift Box!")
                            .font(.system(size: 12)).foregroundStyle(.white.opacity(0.85)).multilineTextAlignment(.center)
                        Text("To: \(toName) · From: Jethro Cheung").font(.system(size: 11, weight: .bold)).foregroundStyle(.pink)
                    }
                    .padding(14)
                    .background(Color.green.opacity(0.16), in: RoundedRectangle(cornerRadius: 14))
                    .overlay(RoundedRectangle(cornerRadius: 14).stroke(Color.yellow.opacity(0.55), lineWidth: 1.5))
                } else {
                    // Condition 1: Simple Defeat (< Level 10)
                    Text("❄️ ARENA DEFEAT")
                        .font(.system(size: 11, weight: .black))
                        .padding(.horizontal, 12).padding(.vertical, 5)
                        .background(Color.red.opacity(0.22), in: Capsule())
                        .foregroundStyle(.red)
                    Text("All Pokémon Fainted!").font(.system(size: 22, weight: .black))
                    VStack(spacing: 6) {
                        Text("❄️ Merry Christmas, \(toName)!").font(.system(size: 15, weight: .black)).foregroundStyle(.yellow)
                        Text("Wishing you a joyful holiday! Try again and reach Level 10+!")
                            .font(.system(size: 12)).foregroundStyle(.white.opacity(0.85)).multilineTextAlignment(.center)
                        Text("To: \(toName) · From: Jethro Cheung").font(.system(size: 11, weight: .bold)).foregroundStyle(.pink)
                    }
                    .padding(14)
                    .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 14))
                }

                HStack(spacing: 12) {
                    resultStat("POINTS", "+\(state.score)")
                    resultStat("DEFEATED", "\(state.kills)")
                    resultStat("WAVE", "\(state.wave)")
                }

                if isVictory {
                    Button("CONTINUE ENDLESS") { state.onContinueEndless?() }
                        .font(.system(size: 14, weight: .black))
                        .frame(maxWidth: .infinity).padding(.vertical, 13)
                        .background(LinearGradient(colors: [.purple, .pink], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 12))
                        .foregroundStyle(.white)
                }

                Button("PLAY AGAIN") { state.onStartRun?(state.selectedHeroId) }
                    .font(.system(size: 14, weight: .black))
                    .frame(maxWidth: .infinity).padding(.vertical, 13)
                    .background(LinearGradient(colors: [.red, .orange], startPoint: .leading, endPoint: .trailing), in: RoundedRectangle(cornerRadius: 12))
                    .foregroundStyle(.white)

                Button("STARTER SELECT") { state.onQuitToMenu?() }
                    .font(.system(size: 13, weight: .bold))
                    .foregroundStyle(.secondary)
            }
            .padding(24)
            .background(Color(red: 0.07, green: 0.10, blue: 0.19), in: RoundedRectangle(cornerRadius: 22))
            .padding(.horizontal, 22)
        }
    }

    private func resultStat(_ label: String, _ value: String) -> some View {
        VStack(spacing: 3) {
            Text(label).font(.system(size: 9, weight: .bold)).foregroundStyle(.secondary)
            Text(value).font(.system(size: 17, weight: .black).monospacedDigit())
        }
        .frame(maxWidth: .infinity)
        .padding(.vertical, 10)
        .background(Color.white.opacity(0.06), in: RoundedRectangle(cornerRadius: 12))
    }
}
