import SwiftUI
import UIKit

// MARK: - Real PokéAPI Data Models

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

struct PokemonEntry: Codable, Identifiable {
    let id: Int
    let name: String
    let role: String
    let types: [String]
    let stats: PokemonStats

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

// MARK: - Authentic Elemental Type Colors & Effectiveness Chart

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
        default:         return UIColor(red: 0.58, green: 0.64, blue: 0.72, alpha: 1)
        }
    }

    static func color(for type: String) -> Color {
        Color(uiColor: uiColor(for: type))
    }

    private static let chart: [String: [String: Double]] = [
        "electric": ["water": 2, "flying": 2, "grass": 0.5, "electric": 0.5, "dragon": 0.5, "ground": 0.35],
        "fire":     ["grass": 2, "bug": 2, "steel": 2, "fire": 0.5, "water": 0.5, "rock": 0.5, "dragon": 0.5],
        "water":    ["fire": 2, "ground": 2, "rock": 2, "water": 0.5, "grass": 0.5, "dragon": 0.5],
        "grass":    ["water": 2, "ground": 2, "rock": 2, "fire": 0.5, "grass": 0.5, "poison": 0.5, "flying": 0.5, "bug": 0.5, "dragon": 0.5, "steel": 0.5],
        "ghost":    ["psychic": 2, "ghost": 2, "normal": 0.35],
        "poison":   ["grass": 2, "poison": 0.5, "ground": 0.5, "rock": 0.5, "ghost": 0.5, "steel": 0.35],
        "flying":   ["grass": 2, "fighting": 2, "bug": 2, "electric": 0.5, "rock": 0.5, "steel": 0.5],
        "psychic":  ["fighting": 2, "poison": 2, "psychic": 0.5, "steel": 0.5],
        "dragon":   ["dragon": 2, "steel": 0.5],
        "normal":   ["rock": 0.5, "steel": 0.5, "ghost": 0.35],
        "fighting": ["normal": 2, "rock": 2, "steel": 2, "poison": 0.5, "flying": 0.5, "psychic": 0.5, "bug": 0.5, "ghost": 0.35],
        "rock":     ["fire": 2, "flying": 2, "bug": 2, "fighting": 0.5, "ground": 0.5, "steel": 0.5],
        "ground":   ["fire": 2, "electric": 2, "poison": 2, "rock": 2, "steel": 2, "grass": 0.5, "bug": 0.5, "flying": 0.35],
        "bug":      ["grass": 2, "psychic": 2, "fire": 0.5, "fighting": 0.5, "poison": 0.5, "flying": 0.5, "ghost": 0.5, "steel": 0.5],
        "steel":    ["rock": 2, "fire": 0.5, "water": 0.5, "electric": 0.5, "steel": 0.5],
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

// MARK: - Playable Hero Kits & Special Skills

struct HeroKit {
    let title: String
    let weaponName: String
    let weaponDesc: String
    let skillName: String
    let skillIcon: String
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
            title: "Volt Striker",
            weaponName: "Twin Volt Bolt",
            weaponDesc: "Rapid electric shots that chain-zap nearby foes.",
            skillName: "Thunderbolt Storm",
            skillIcon: "⚡",
            skillDesc: "Calls 8 sky lightning strikes that paralyze foes & clear bullets.",
            attackType: "electric",
            fireRate: 5.5, projectileSpeed: 560, projectileCount: 2, spread: 0.11,
            damageMult: 0.88, pierce: 0, chain: 1, homing: 0, knockback: 45,
            maxHp: 115, moveSpeed: 235, dashCooldown: 1.4
        ),
        6: HeroKit(
            title: "Flame Sweeper",
            weaponName: "Flamethrower Blast",
            weaponDesc: "High-damage piercing fireballs that tear through swarms.",
            skillName: "Blast Burn Inferno",
            skillIcon: "🔥",
            skillDesc: "3 expanding fireball rings + burning lava zones on the floor.",
            attackType: "fire",
            fireRate: 3.5, projectileSpeed: 490, projectileCount: 1, spread: 0.08,
            damageMult: 1.45, pierce: 2, chain: 0, homing: 0, knockback: 75,
            maxHp: 135, moveSpeed: 215, dashCooldown: 1.7
        ),
        9: HeroKit(
            title: "Hydro Tank",
            weaponName: "Hydro Cannon Spread",
            weaponDesc: "3-way pressurized water blast with heavy knockback.",
            skillName: "Hydro Vortex Beam",
            skillIcon: "💧",
            skillDesc: "360° rotating twin water beams + protective Water Shell shield.",
            attackType: "water",
            fireRate: 2.8, projectileSpeed: 465, projectileCount: 3, spread: 0.28,
            damageMult: 0.94, pierce: 0, chain: 0, homing: 0, knockback: 135,
            maxHp: 160, moveSpeed: 195, dashCooldown: 1.85
        ),
        3: HeroKit(
            title: "Tactical Controller",
            weaponName: "Homing Razor Leaf",
            weaponDesc: "Twin seeking grass blades that curve toward enemies.",
            skillName: "Solar Beam Bloom",
            skillIcon: "🌿",
            skillDesc: "Piercing Solar Beam laser sweeping foes + restores 35 HP.",
            attackType: "grass",
            fireRate: 4.0, projectileSpeed: 460, projectileCount: 2, spread: 0.24,
            damageMult: 0.96, pierce: 1, chain: 0, homing: 3.6, knockback: 55,
            maxHp: 150, moveSpeed: 205, dashCooldown: 1.75
        ),
        94: HeroKit(
            title: "Phantom Assassin",
            weaponName: "Shadow Ball Barrage",
            weaponDesc: "Fast spectral orbs with ultra-fast Phantom Dash.",
            skillName: "Nightmare Black Hole",
            skillIcon: "👻",
            skillDesc: "Opens a gravity vortex that pulls & detonates foes.",
            attackType: "ghost",
            fireRate: 4.8, projectileSpeed: 540, projectileCount: 2, spread: 0.14,
            damageMult: 1.12, pierce: 1, chain: 0, homing: 1.0, knockback: 40,
            maxHp: 105, moveSpeed: 245, dashCooldown: 1.15
        ),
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
        PokeUpgrade(id: "power-herb", name: "Power Herb", badge: "SKILL", color: .pink, desc: "+40% Special Skill charge rate & +30% instant charge."),
        PokeUpgrade(id: "razor-fang", name: "Razor Fang", badge: "PIERCE", color: .red, desc: "+1 Projectile Pierce & +20% Projectile Speed."),
    ]
}

// MARK: - Roster Loader

final class PokemonRoster {
    static let shared = PokemonRoster()
    let all: [PokemonEntry]
    let byId: [Int: PokemonEntry]
    let heroes: [PokemonEntry]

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
        self.heroes = loaded.filter { $0.role == "heroes" }
    }
}
