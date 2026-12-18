import SwiftUI
import UIKit

// MARK: - Real PokéAPI Data Models (All 1,025 Pokémon)

struct PokemonDataset: Codable {
    let source: String
    let count: Int
    let pokemon: [PokemonEntry]
}

struct PokemonStats: Codable {
    let hp: Int
    let attack: Int
    let defense: Int
    let spAttack: Int
    let spDefense: Int
    let speed: Int
}

struct PokemonAssets: Codable {
    let artwork: String?
    let sprite: String?
    let cry: String?
}

struct PokemonEntry: Codable, Identifiable {
    let id: Int
    let name: String
    let role: String
    let types: [String]
    let stats: PokemonStats
    let bst: Int?
    let assets: PokemonAssets?

    var totalStats: Int {
        bst ?? (stats.hp + stats.attack + stats.defense + stats.spAttack + stats.spDefense + stats.speed)
    }

    var unlockCost: Int {
        if PokemonRoster.starterIds.contains(id) { return 0 }
        if totalStats >= 550 { return 1200 }
        if totalStats >= 450 { return 600 }
        return 300
    }

    var artworkURL: URL? {
        if let raw = assets?.artwork, raw.hasPrefix("http") {
            return URL(string: raw)
        }
        return URL(string: "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/\(id).png")
    }

    var artworkUIImage: UIImage? {
        if let url = Bundle.main.url(forResource: "\(id)", withExtension: "png", subdirectory: "PokemonArtwork"),
           let img = UIImage(contentsOfFile: url.path) {
            return img
        }
        if let url = Bundle.main.url(forResource: "\(id)", withExtension: "png"),
           let img = UIImage(contentsOfFile: url.path) {
            return img
        }
        return nil
    }
}

// MARK: - Authentic 18-Type Colors & Effectiveness Chart

enum PokeTypes {
    static func uiColor(for type: String) -> UIColor {
        switch type.lowercased() {
        case "electric": return UIColor(red: 0.98, green: 0.80, blue: 0.08, alpha: 1)
        case "fire":     return UIColor(red: 0.98, green: 0.45, blue: 0.09, alpha: 1)
        case "water":    return UIColor(red: 0.22, green: 0.74, blue: 0.97, alpha: 1)
        case "grass":    return UIColor(red: 0.13, green: 0.77, blue: 0.37, alpha: 1)
        case "ghost":    return UIColor(red: 0.66, green: 0.33, blue: 0.97, alpha: 1)
        case "poison":   return UIColor(red: 0.75, green: 0.15, blue: 0.83, alpha: 1)
        case "flying":   return UIColor(red: 0.51, green: 0.55, blue: 0.97, alpha: 1)
        case "steel":    return UIColor(red: 0.80, green: 0.84, blue: 0.88, alpha: 1)
        case "psychic":  return UIColor(red: 0.93, green: 0.28, blue: 0.60, alpha: 1)
        case "rock":     return UIColor(red: 0.79, green: 0.54, blue: 0.02, alpha: 1)
        case "ground":   return UIColor(red: 0.85, green: 0.47, blue: 0.02, alpha: 1)
        case "fighting": return UIColor(red: 0.94, green: 0.27, blue: 0.27, alpha: 1)
        case "bug":      return UIColor(red: 0.52, green: 0.80, blue: 0.09, alpha: 1)
        case "dragon":   return UIColor(red: 0.39, green: 0.40, blue: 0.95, alpha: 1)
        case "ice":      return UIColor(red: 0.40, green: 0.91, blue: 0.98, alpha: 1)
        case "dark":     return UIColor(red: 0.39, green: 0.45, blue: 0.55, alpha: 1)
        case "fairy":    return UIColor(red: 0.96, green: 0.45, blue: 0.71, alpha: 1)
        default:         return UIColor(red: 0.58, green: 0.64, blue: 0.72, alpha: 1)
        }
    }

    static func color(for type: String) -> Color {
        Color(uiColor: uiColor(for: type))
    }

    private static let chart: [String: [String: Double]] = [
        "electric": ["water": 2, "flying": 2, "grass": 0.5, "electric": 0.5, "dragon": 0.5, "ground": 0.35],
        "fire":     ["grass": 2, "ice": 2, "bug": 2, "steel": 2, "fire": 0.5, "water": 0.5, "rock": 0.5, "dragon": 0.5],
        "water":    ["fire": 2, "ground": 2, "rock": 2, "water": 0.5, "grass": 0.5, "dragon": 0.5],
        "grass":    ["water": 2, "ground": 2, "rock": 2, "fire": 0.5, "grass": 0.5, "poison": 0.5, "flying": 0.5, "bug": 0.5, "dragon": 0.5, "steel": 0.5],
        "ghost":    ["psychic": 2, "ghost": 2, "dark": 0.5, "normal": 0.35],
        "poison":   ["grass": 2, "fairy": 2, "poison": 0.5, "ground": 0.5, "rock": 0.5, "ghost": 0.5, "steel": 0.35],
        "flying":   ["grass": 2, "fighting": 2, "bug": 2, "electric": 0.5, "rock": 0.5, "steel": 0.5],
        "psychic":  ["fighting": 2, "poison": 2, "psychic": 0.5, "steel": 0.5, "dark": 0.35],
        "dragon":   ["dragon": 2, "steel": 0.5, "fairy": 0.35],
        "normal":   ["rock": 0.5, "steel": 0.5, "ghost": 0.35],
        "fighting": ["normal": 2, "ice": 2, "rock": 2, "dark": 2, "steel": 2, "poison": 0.5, "flying": 0.5, "psychic": 0.5, "bug": 0.5, "fairy": 0.5, "ghost": 0.35],
        "rock":     ["fire": 2, "ice": 2, "flying": 2, "bug": 2, "fighting": 0.5, "ground": 0.5, "steel": 0.5],
        "ground":   ["fire": 2, "electric": 2, "poison": 2, "rock": 2, "steel": 2, "grass": 0.5, "bug": 0.5, "flying": 0.35],
        "bug":      ["grass": 2, "psychic": 2, "dark": 2, "fire": 0.5, "fighting": 0.5, "poison": 0.5, "flying": 0.5, "ghost": 0.5, "steel": 0.5, "fairy": 0.5],
        "steel":    ["ice": 2, "rock": 2, "fairy": 2, "fire": 0.5, "water": 0.5, "electric": 0.5, "steel": 0.5],
        "ice":      ["grass": 2, "ground": 2, "flying": 2, "dragon": 2, "fire": 0.5, "water": 0.5, "ice": 0.5, "steel": 0.5],
        "dark":     ["psychic": 2, "ghost": 2, "fighting": 0.5, "dark": 0.5, "fairy": 0.5],
        "fairy":    ["fighting": 2, "dragon": 2, "dark": 2, "fire": 0.5, "poison": 0.5, "steel": 0.5],
    ]

    static func effectiveness(attack: String, defenderTypes: [String]) -> Double {
        let row = chart[attack.lowercased()] ?? [:]
        var mult = 1.0
        for def in defenderTypes {
            if let v = row[def.lowercased()] {
                mult *= v
            }
        }
        return mult
    }
}

// MARK: - Playable Hero Kits & Special Skills (All 1,025 Pokémon)

struct HeroKit {
    let title: String
    let weaponName: String
    let weaponDesc: String
    let skillName: String
    let skillIcon: String
    let skillArchetype: String
    let skillDesc: String
    let attackType: String
    let fireRate: Double
    let projectileSpeed: CGFloat
    let projectileCount: Int
    let spread: CGFloat
    let damageMult: Double
    let pierce: Int
    let chain: Int
    let homing: CGFloat
    let knockback: CGFloat
    let maxHp: Double
    let moveSpeed: CGFloat
    let dashCooldown: Double

    static let all: [Int: HeroKit] = [
        25: HeroKit(
            title: "Volt Striker", weaponName: "Twin Volt Bolt",
            weaponDesc: "Rapid electric shots that chain-zap nearby foes.",
            skillName: "Thunderbolt Storm", skillIcon: "⚡", skillArchetype: "thunder_storm",
            skillDesc: "Calls 8 sky lightning strikes that paralyze foes & clear bullets.",
            attackType: "electric", fireRate: 5.5, projectileSpeed: 560, projectileCount: 2, spread: 0.11,
            damageMult: 0.88, pierce: 0, chain: 1, homing: 0, knockback: 45, maxHp: 115, moveSpeed: 235, dashCooldown: 1.4
        ),
        6: HeroKit(
            title: "Flame Sweeper", weaponName: "Flamethrower Blast",
            weaponDesc: "High-damage piercing fireballs that tear through swarms.",
            skillName: "Blast Burn Inferno", skillIcon: "🔥", skillArchetype: "fire_zone",
            skillDesc: "3 expanding fireball rings + burning lava zones on the floor.",
            attackType: "fire", fireRate: 3.5, projectileSpeed: 490, projectileCount: 1, spread: 0.08,
            damageMult: 1.45, pierce: 2, chain: 0, homing: 0, knockback: 75, maxHp: 135, moveSpeed: 215, dashCooldown: 1.7
        ),
        9: HeroKit(
            title: "Hydro Tank", weaponName: "Hydro Cannon Spread",
            weaponDesc: "3-way pressurized water blast with heavy knockback.",
            skillName: "Hydro Vortex Beam", skillIcon: "💧", skillArchetype: "hydro_vortex",
            skillDesc: "360° rotating twin water beams + protective Water Shell shield.",
            attackType: "water", fireRate: 2.8, projectileSpeed: 465, projectileCount: 3, spread: 0.28,
            damageMult: 0.94, pierce: 0, chain: 0, homing: 0, knockback: 135, maxHp: 160, moveSpeed: 195, dashCooldown: 1.85
        ),
        3: HeroKit(
            title: "Tactical Controller", weaponName: "Homing Razor Leaf",
            weaponDesc: "Twin seeking grass blades that curve toward enemies.",
            skillName: "Solar Beam Bloom", skillIcon: "🌿", skillArchetype: "solar_beam",
            skillDesc: "Piercing Solar Beam laser sweeping foes + restores 35 HP.",
            attackType: "grass", fireRate: 4.0, projectileSpeed: 460, projectileCount: 2, spread: 0.24,
            damageMult: 0.96, pierce: 1, chain: 0, homing: 3.6, knockback: 55, maxHp: 150, moveSpeed: 205, dashCooldown: 1.75
        ),
        94: HeroKit(
            title: "Phantom Assassin", weaponName: "Shadow Ball Barrage",
            weaponDesc: "Fast spectral orbs with ultra-fast Phantom Dash.",
            skillName: "Nightmare Black Hole", skillIcon: "👻", skillArchetype: "black_hole",
            skillDesc: "Opens a gravity vortex that pulls & detonates foes.",
            attackType: "ghost", fireRate: 4.8, projectileSpeed: 540, projectileCount: 2, spread: 0.14,
            damageMult: 1.12, pierce: 1, chain: 0, homing: 1.0, knockback: 40, maxHp: 105, moveSpeed: 245, dashCooldown: 1.15
        ),
    ]

    static func forPokemon(_ entry: PokemonEntry?) -> HeroKit {
        guard let entry else { return all[25]! }
        if let custom = all[entry.id] { return custom }
        let t = entry.types.first ?? "normal"
        let atk = Double(max(entry.stats.attack, entry.stats.spAttack))
        let spd = Double(entry.stats.speed)

        let arch: (String, String, String, String, Int, Int, CGFloat) = {
            switch t {
            case "electric", "fighting", "flying", "bug":
                return ("Volt Striker", "Storm Volley", "Thunderbolt Storm", "⚡", 1, 0, 0)
            case "fire", "dragon", "rock", "ground":
                return ("Flame Sweeper", "Inferno Blast", "Blast Burn Inferno", "🔥", 0, 2, 0)
            case "water", "ice":
                return ("Frost & Tide", "Tidal Spread", "Hydro Vortex Beam", "💧", 0, 0, 0)
            case "grass", "fairy", "steel", "normal":
                return ("Solar Seeker", "Radiant Blades", "Solar Beam Bloom", "🌿", 0, 1, 3.0)
            default:
                return ("Spectral Hunter", "Shadow Orbs", "Nightmare Black Hole", "👻", 0, 1, 1.2)
            }
        }()

        let archKey: String = {
            switch arch.3 {
            case "⚡": return "thunder_storm"
            case "🔥": return "fire_zone"
            case "💧": return "hydro_vortex"
            case "🌿": return "solar_beam"
            default:   return "black_hole"
            }
        }()

        return HeroKit(
            title: arch.0,
            weaponName: arch.1,
            weaponDesc: "\(t.uppercased()) elemental volley scaled from real PokéAPI stats.",
            skillName: arch.2,
            skillIcon: arch.3,
            skillArchetype: archKey,
            skillDesc: "Signature \(t.uppercased()) Special Skill.",
            attackType: t,
            fireRate: max(2.8, min(5.6, 2.8 + spd * 0.022)),
            projectileSpeed: CGFloat(max(450, min(580, 440 + spd * 1.1))),
            projectileCount: archKey == "hydro_vortex" ? 3 : 2,
            spread: archKey == "hydro_vortex" ? 0.25 : 0.14,
            damageMult: max(0.85, min(1.4, 0.78 + atk * 0.004)),
            pierce: arch.5,
            chain: arch.4,
            homing: arch.6,
            knockback: 65,
            maxHp: (92.0 + Double(entry.stats.hp) * 0.72).rounded(),
            moveSpeed: CGFloat(max(185, min(255, 180 + spd * 0.6))),
            dashCooldown: max(1.1, min(1.9, 2.0 - spd * 0.006))
        )
    }
}

// MARK: - Learnable Second Skills (Unlocked after Level 10)

struct SecondSkill: Identifiable {
    let id: String
    let name: String
    let icon: String
    let badge: String
    let color: Color
    let desc: String

    static let pool: [SecondSkill] = [
        SecondSkill(id: "aegis_barrier", name: "Aegis Barrier", icon: "🛡️", badge: "DEFENSE", color: .cyan, desc: "3.0s invulnerable shield + radial knockback shockwave."),
        SecondSkill(id: "draco_meteors", name: "Draco Meteor Rain", icon: "☄️", badge: "BOMBARD", color: .orange, desc: "Calls 9 explosive cosmic meteors across the arena."),
        SecondSkill(id: "blizzard_freeze", name: "Blizzard Freeze", icon: "❄️", badge: "CONTROL", color: .teal, desc: "Freezes ALL enemies on screen for 3.2s with Ice damage."),
        SecondSkill(id: "hurricane_cyclone", name: "Hurricane Cyclone", icon: "🌪️", badge: "ORBIT", color: .indigo, desc: "3 orbiting cyclones shred foes & erase enemy bullets for 4s."),
        SecondSkill(id: "hyper_beam", name: "Hyper Overdrive", icon: "✨", badge: "BURST", color: .pink, desc: "Colossal crimson Hyper Beam + 4s fire-rate overdrive."),
        SecondSkill(id: "recover_haste", name: "Recover & Haste", icon: "💖", badge: "SUPPORT", color: .green, desc: "+60 HP (+25 HP to benched allies) & 5s speed/fire boost."),
    ]
}

// MARK: - Between-Wave Roguelite Poké-Item Upgrades

struct PokeUpgrade: Identifiable {
    let id: String
    let name: String
    let badge: String
    let color: Color
    let desc: String

    static let pool: [PokeUpgrade] = [
        PokeUpgrade(id: "choice-specs", name: "Choice Specs", badge: "OFFENSE", color: .orange, desc: "+28% Attack Damage on all elemental shots."),
        PokeUpgrade(id: "quick-claw", name: "Quick Claw", badge: "SPEED", color: .yellow, desc: "+22% Fire Rate for faster elemental volleys."),
        PokeUpgrade(id: "scope-lens", name: "Scope Lens", badge: "MULTISHOT", color: .cyan, desc: "+1 Extra Projectile per shot."),
        PokeUpgrade(id: "choice-scarf", name: "Choice Scarf", badge: "MOBILITY", color: .purple, desc: "+14% Move Speed & -18% Dash Cooldown."),
        PokeUpgrade(id: "leftovers", name: "Leftovers", badge: "SURVIVAL", color: .green, desc: "+30 Max HP and immediately restore 45 HP."),
        PokeUpgrade(id: "assault-vest", name: "Assault Vest", badge: "DEFENSE", color: .indigo, desc: "+15% Damage Reduction & restore 25 HP."),
        PokeUpgrade(id: "power-herb", name: "Power Herb", badge: "SKILL", color: .pink, desc: "+40% Skill charge rate & +30% instant charge."),
        PokeUpgrade(id: "razor-fang", name: "Razor Fang", badge: "PIERCE", color: .red, desc: "+1 Projectile Pierce & +20% Projectile Speed."),
    ]
}

// MARK: - Roster Loader

final class PokemonRoster {
    static let starterIds: [Int] = [25, 6, 9, 3, 94]
    static let shared = PokemonRoster()
    let all: [PokemonEntry]
    let byId: [Int: PokemonEntry]
    let starters: [PokemonEntry]

    private init() {
        var loaded: [PokemonEntry] = []
        if let url = Bundle.main.url(forResource: "pokemon_data", withExtension: "json"),
           let data = try? Data(contentsOf: url),
           let decoded = try? JSONDecoder().decode(PokemonDataset.self, from: data) {
            loaded = decoded.pokemon
        }
        self.all = loaded
        var map: [Int: PokemonEntry] = [:]
        for p in loaded { map[p.id] = p }
        self.byId = map
        self.starters = Self.starterIds.compactMap { map[$0] }
    }
}
