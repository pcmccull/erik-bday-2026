# Erik's Symphony of Destruction
## Game Design and AI Implementation Instructions

### 1. Mission

Develop a complete, polished, browser-based 2D arcade fighting game titled **Erik's Symphony of Destruction**.

The game is a personalized tribute to Erik and his love of Megadeth and thrash metal. It should combine the gameplay of classic arcade fighting games with the imagery, humor, energy, and apocalyptic atmosphere of 1980s and 1990s heavy metal.

The game should feel like a finished independent arcade game, not a browser application or technical demonstration.

**Primary design goals:**

- Easy to learn and immediately enjoyable.
- Visually polished and entertaining.
- Recognizable depiction of Erik as the main character.
- Satisfying combat with exaggerated effects.
- Unique opponents and environments.
- Playable on desktop, iPhone, and Android.
- Approximately 10–15 minutes to complete.
- No accounts, server, installation, or downloads required.

### 2. Technology

Use the following technology stack:

- TypeScript
- Phaser 3
- Vite
- HTML5 Canvas / WebGL
- Web Audio
- Local storage for progression and settings
- Vitest for unit testing
- Playwright for browser testing

The application must be deployable as a static website.

**Rendering requirements:**

- Render all game screens, menus, HUD elements, buttons, characters, backgrounds, and mobile controls through the game engine.
- Do not use HTML containers or CSS overlays for the game interface.
- Use a virtual game resolution of 1280 × 720.
- Scale proportionally to the available screen.
- Support landscape mobile gameplay.
- Respect mobile safe areas.
- Target 60 FPS on desktop and modern mobile devices.
- Provide keyboard and multitouch input.

### 3. Game identity

**Title:** Erik's Symphony of Destruction

**Tagline:** One Man. One Guitar. Total Destruction.

**Genre:** Single-player 2D arcade fighting game.

**Visual style:** High-quality retro pixel art inspired by 1990s arcade fighting games and thrash metal album artwork.

**Tone:** Over-the-top, humorous, rebellious, energetic, and theatrical. Violence should be stylized and non-graphic.

**Story:**

The world has fallen under the control of the Metal Tyrant, an evil ruler who has outlawed heavy metal and replaced it with elevator music.

Erik, armed with an electric guitar and an unstoppable love of thrash metal, must battle five powerful enemies to restore heavy metal to the world.

Every defeated enemy brings Erik closer to the ultimate showdown.

### 4. Core gameplay loop

1. Introduce the arena and opponent.
2. Begin the fight with a dramatic countdown.
3. Move, attack, jump, dodge, and block.
4. Build the Metal Meter through successful combat.
5. Unleash special guitar-powered attacks.
6. Defeat the opponent.
7. Celebrate with a unique victory animation.
8. Unlock a new ability.
9. Advance to the next arena.
10. Defeat the Metal Tyrant and restore heavy metal.

Each encounter should last approximately 60–120 seconds.

Restore Erik's health between levels. If Erik loses, allow him to immediately retry the current level without restarting the entire game.

### 5. Main character: Erik

Use the supplied reference photograph to create Erik's character.

Preserve recognizable facial characteristics, blond hair, and friendly expression while transforming him into an exaggerated arcade-style heavy metal hero.

Do not simply place a photograph on top of a generic character sprite.

**Character appearance:**

- Blond hair.
- Black heavy metal T-shirt.
- Dark or ripped jeans.
- Combat boots.
- Wristbands.
- Angular red-and-black electric guitar.
- Confident, slightly humorous facial expressions.

**Required animations:**

- Idle headbanging.
- Walking.
- Running.
- Jumping.
- Landing.
- Punching.
- Kicking.
- Guitar swinging.
- Blocking.
- Dodging.
- Taking damage.
- Knockback.
- Falling.
- Getting up.
- Special attacks.
- Victory celebration.
- Defeat.

The victory animation should feature Erik playing air guitar or raising his hand in the horns gesture.

Maintain consistent proportions and appearance across all animations.

### 6. Combat system

Combat must be approachable for casual players while rewarding timing, movement, and strategic use of special abilities.

Avoid complex fighting-game button combinations.

#### Basic controls

| Action | Keyboard | Mobile |
|---|---|---|
| Move left | A / Left Arrow | Left button |
| Move right | D / Right Arrow | Right button |
| Jump | W / Up Arrow | Jump button |
| Attack | J | Attack button |
| Block | K | Block button |
| Special | L | Special button |
| Pause | Escape | Pause button |

The mobile controls must support simultaneous movement and attacks.

#### Attack combos

Repeatedly pressing the attack button performs a three-hit combo:

1. Quick punch.
2. Heavy kick.
3. Powerful guitar swing.

The third attack causes significant knockback.

Implement input buffering so combat feels responsive. Holding an attack button should not automatically produce unlimited attacks.

#### Combat mechanics

- Health points.
- Attack cooldowns.
- Attack hitboxes and character hurtboxes.
- Knockback.
- Hit stun.
- Blocking and reduced damage.
- Temporary invulnerability after knockdowns.
- Attack anticipation.
- Combo detection.
- Critical hits where appropriate.
- Clearly communicated enemy attack patterns.

Starting balance:

| Attack | Base damage |
|---|---:|
| Punch | 5 |
| Kick | 8 |
| Guitar swing | 12 |
| Jump attack | 10 |
| Special attack | 25–40 |
| Ultimate attack | 50 |

Erik starts each fight with 100 health points.

Store combat parameters in configurable data files rather than hardcoding them into character logic.

### 7. Metal Meter

Introduce a secondary power meter called the **Metal Meter**.

The meter ranges from 0 to 100 and fills through:

- Successful attacks.
- Completing combos.
- Perfect blocks.
- Receiving damage.
- Defeating certain boss phases.

The meter should glow increasingly intensely as it fills.

When fully charged:

- Erik's character briefly glows.
- Guitar feedback plays.
- The special attack button pulses.
- The game displays “UNLEASH THE METAL!”

Activating a special consumes the meter.

### 8. Special attacks

Special attacks should be the most visually impressive part of the game.

#### Symphony of Destruction

Erik plays a powerful guitar riff that generates a massive soundwave across the arena.

Effects:

- Expanding soundwave.
- Electric sparks.
- Camera shake.
- Knockback.
- Heavy guitar chord.

Available from the first level.

#### Headbanger's Fury

Erik charges forward and delivers a rapid series of devastating headbutts.

Effects:

- Flaming aura.
- Multiple impact flashes.
- Increasing combo counter.
- Dramatic final impact.

Unlocked after defeating the first boss.

#### Rust in Peace

Erik slams his guitar into the ground, releasing radioactive energy.

Effects:

- Green lightning.
- Toxic energy eruption.
- Temporary opponent stun.
- Environmental lighting changes.

Unlocked after defeating the second boss.

#### Tornado of Souls

Erik spins his guitar, creating a destructive whirlwind.

Effects:

- Rotating energy trails.
- Multiple hits.
- Flying debris.
- Enemy launched into the air.

Unlocked after defeating the third boss.

#### Holy Wars

Erik's ultimate attack.

Time briefly slows as Erik performs an enormous guitar solo. Lightning strikes the arena and a massive energy blast engulfs the opponent.

Effects:

- Cinematic camera zoom.
- Lightning.
- Fire.
- Dramatic silhouette.
- Original guitar solo.
- Powerful finishing impact.

Unlocked after defeating the fourth boss.

Allow the player to select an unlocked special attack between levels. Keep the in-combat controls simple by providing a single special attack button.

### 9. Levels and bosses

Create five distinct arenas. Each arena must have original artwork, animated environmental details, a unique soundtrack, and an opponent with different attack patterns.

#### Level 1: Killing Is My Business

**Environment:** The back alley of an underground heavy metal nightclub.

Visual elements:

- Brick walls.
- Flickering neon signs.
- Concert posters.
- Steam vents.
- Dumpsters.
- Animated silhouettes of concert attendees.

**Opponent:** The Angry Bouncer

An oversized nightclub bouncer who refuses to let Erik enter.

Attacks:

- Heavy punch.
- Shoulder charge.
- Ground stomp.

Behavior:

- Slow and aggressive.
- Easily readable attack anticipation.
- Teaches the player the basic combat mechanics.

Victory message: “YOU'RE ON THE GUEST LIST!”

#### Level 2: Peace Sells

**Environment:** A ruined city controlled by a corrupt corporation.

Visual elements:

- Destroyed skyscrapers.
- Propaganda billboards.
- Burning vehicles.
- Searchlights.
- Animated smoke.

**Opponent:** The Corporate Overlord

A ridiculous businessman wearing an armored business suit.

Attacks:

- Briefcase swing.
- Flying stacks of paperwork.
- Charging attack.
- Defensive shield.

Behavior:

- Alternates between ranged attacks and defensive positions.
- Vulnerable after completing powerful attacks.

Victory message: “HOSTILE TAKEOVER COMPLETE!”

#### Level 3: Rust in Peace

**Environment:** An abandoned radioactive industrial facility.

Visual elements:

- Toxic waste barrels.
- Green radioactive pools.
- Warning lights.
- Industrial machinery.
- Electrical sparks.

**Opponent:** The Toxic Reaper

An original skeletal warrior wearing industrial armor.

Attacks:

- Toxic energy projectile.
- Lunging melee attack.
- Radioactive ground eruption.
- Short-range teleport.

Behavior:

- Faster and less predictable.
- Encourages jumping and dodging.

Victory message: “ABSOLUTELY TOXIC!”

#### Level 4: Countdown to Extinction

**Environment:** A massive underground doomsday fortress.

Visual elements:

- Giant countdown clock.
- Computer terminals.
- Industrial pipes.
- Emergency lighting.
- Mechanical equipment.

**Opponent:** The Doomsday Machine

An enormous mechanical fighting robot.

Attacks:

- Mechanical fist.
- Laser sweep.
- Ground shockwave.
- Overcharged energy blast.

Behavior:

- Heavy armor.
- Clearly telegraphed powerful attacks.
- Vulnerable during overheating periods.
- Multiple combat phases.

Victory message: “COUNTDOWN CANCELED!”

#### Level 5: The Final Shred

**Environment:** An enormous heavy metal concert stage at the end of the world.

Visual elements:

- Towering amplifiers.
- Flames.
- Lightning.
- Giant speaker stacks.
- Red spotlights.
- Cheering crowd silhouettes.
- Apocalyptic skyline.

**Opponent:** The Metal Tyrant

An armored villain wielding a massive electric guitar.

Attacks:

- Guitar combos.
- Soundwave projectiles.
- Lightning attacks.
- Counterattacks.
- Summoned energy pillars.

The boss has three phases:

1. Traditional melee combat.
2. Aggressive guitar-powered ranged attacks.
3. An intense final battle with amplified attacks and environmental effects.

The final phase should feel difficult but achievable.

Upon victory, the stage erupts in fireworks, the crowd cheers, and Erik performs the greatest guitar solo in history.

Victory message: “ERIK — UNDISPUTED GOD OF THRASH!”

### 10. Enemy artificial intelligence

Implement enemy behavior using configurable finite-state machines.

Supported states:

- Idle
- Approach
- Retreat
- Attack anticipation
- Attack
- Recover
- Block
- Dodge
- Stunned
- Knocked down
- Special attack
- Defeated

Every opponent must have distinct behaviors, movement speeds, attack timing, attack selection probabilities, and vulnerabilities.

Avoid unfair AI that reacts instantly to player inputs. Enemies should communicate powerful attacks through animations, lighting, sound, and anticipation periods.

Provide three difficulty levels:

| Difficulty | Description |
|---|---|
| Rock Fan | Forgiving combat for casual players |
| Metalhead | Balanced default experience |
| Thrash Legend | Faster and more challenging opponents |

Difficulty should primarily affect enemy intelligence, aggression, reaction time, damage, and recovery periods.

### 11. Art direction and asset generation

Maintain a consistent, professional pixel-art style across all assets.

**Visual characteristics:**

- Dark charcoal and metallic colors.
- Fiery reds and oranges.
- Radioactive greens.
- Strong silhouettes.
- Dramatic environmental lighting.
- Detailed retro arcade backgrounds.
- Exaggerated character animation.
- Large, satisfying visual effects.

Use approximately 128 × 128 pixel character animation frames, rendered at an appropriate integer scale where practical.

Every arena should include multiple depth layers for parallax effects.

Required environment animations include:

- Fire.
- Smoke.
- Electricity.
- Moving lights.
- Floating dust.
- Animated machinery.
- Crowd silhouettes.

Create a centralized art style guide and asset manifest before generating production artwork.

All character sprite sheets must maintain consistent frame dimensions, positioning, proportions, palette, and lighting.

Do not use emoji, generic geometric shapes, stock icons, or stick figures as final game artwork.

Temporary placeholder assets are acceptable during initial development but must be replaced before completion.

### 12. Game feel

Prioritize the responsiveness and impact of combat.

Implement:

- Hit-stop on powerful attacks.
- Camera shake.
- Impact particles.
- Animated damage indicators.
- Character knockback.
- Combo counters.
- Brief slow motion on finishing attacks.
- Guitar trails.
- Dynamic lighting effects.
- Dramatic special attack introductions.
- Environmental reactions to powerful attacks.

Display entertaining messages based on player performance:

- NICE RIFF!
- THRASH COMBO!
- FACE MELTER!
- ABSOLUTELY METAL!
- TOTAL DESTRUCTION!
- LEGENDARY SHRED!
- NOT METAL ENOUGH!

Visual effects must not obscure important gameplay elements or make enemy attacks difficult to read.

Include settings to reduce screen shake, flashing effects, and motion effects.

### 13. Audio direction

Create original thrash metal-inspired instrumental music.

Each level should have a distinct track featuring combinations of:

- Fast distorted guitar riffs.
- Double bass drums.
- Heavy bass guitar.
- Guitar solos.
- Dramatic breakdowns.

Sound effects should include:

- Punches and kicks.
- Guitar impacts.
- Guitar feedback.
- Power chords.
- Explosions.
- Electrical effects.
- Crowd cheering.
- Enemy taunts.
- Special attack sounds.

Use a dramatic arcade announcer where original or appropriately licensed voice assets are available.

Example announcements:

- “ERIK!”
- “PREPARE TO THRASH!”
- “FIGHT!”
- “METAL POWER!”
- “TOTAL DESTRUCTION!”
- “ERIK WINS!”

Provide separate music and sound effect volume controls.

Initialize audio after the player's first interaction to comply with browser autoplay restrictions.

Do not distribute unauthorized Megadeth recordings, official logos, album artwork, or copied mascot designs. Use original or appropriately licensed assets. Obtain permission before publicly distributing Erik's photographic likeness.

### 14. Game screens

#### Title screen

The title screen should resemble a professionally designed heavy metal album cover.

Include:

- Large metallic game title.
- Erik holding his guitar.
- Animated flames and lightning.
- Atmospheric background animation.
- Original title-screen music.
- Play Game.
- Continue, when progression exists.
- How to Play.
- Settings.
- High Scores.

#### Level introduction

Display:

- Level name.
- Arena artwork.
- Erik's portrait.
- Opponent portrait.
- Humorous opponent description.
- Animated VS graphic.
- Short fight countdown.

#### Combat screen

The HUD should contain:

- Erik's portrait and health bar.
- Enemy portrait and health bar.
- Metal Meter.
- Current combo counter.
- Fight timer.
- Current level.
- Pause button.

Use metallic frames and arcade-style typography.

Mobile controls should be positioned near the lower corners of the game screen without obstructing the characters.

#### Victory screen

Display:

- Unique victory animation.
- Level completion message.
- Score.
- Highest combo.
- Damage taken.
- Completion time.
- Newly unlocked special attack.
- Continue button.

#### Defeat screen

Display:

“NOT METAL ENOUGH!”

Provide:

- Retry.
- Change Difficulty.
- Return to Main Menu.

#### Final victory screen

Display Erik playing guitar in front of an enormous cheering crowd.

Include:

- Fireworks.
- Animated concert lighting.
- Original victory guitar solo.
- Total score.
- Final performance statistics.
- Difficulty completed.
- Replay option.
- Credits.

Finish with the message:

**THE WORLD IS METAL AGAIN. THANKS, ERIK.**

### 15. Scoring and replayability

Award points for:

- Successful attacks.
- Combo length.
- Perfect blocks.
- Special attacks.
- Defeating opponents.
- Remaining health.
- Completion speed.

Award additional bonuses:

- Perfect Victory: Win without taking damage.
- Face Melter: Complete a high-damage combo.
- Guitar Hero: Finish an opponent using a special attack.
- Untouchable: Successfully block multiple consecutive attacks.
- Thrash Legend: Complete the highest difficulty.

Store high scores and unlocked achievements locally.

No online leaderboard is necessary.

### 16. Application architecture

Organize the project into independently maintainable modules.

```text
/
├── AGENTS.md
├── README.md
├── package.json
├── docs/
│   ├── GAME_DESIGN.md
│   ├── ART_STYLE.md
│   ├── AUDIO_STYLE.md
│   └── ASSET_MANIFEST.md
├── public/
│   └── assets/
│       ├── characters/
│       ├── enemies/
│       ├── backgrounds/
│       ├── effects/
│       ├── music/
│       ├── sounds/
│       ├── fonts/
│       └── ui/
├── src/
│   ├── main.ts
│   ├── config/
│   ├── scenes/
│   ├── entities/
│   ├── combat/
│   ├── ai/
│   ├── abilities/
│   ├── animation/
│   ├── effects/
│   ├── input/
│   ├── audio/
│   ├── ui/
│   ├── progression/
│   └── data/
└── tests/
    ├── unit/
    └── e2e/
```

Create separate game scenes for:

- Boot
- Preload
- Main Menu
- How to Play
- Level Introduction
- Combat
- Pause
- Victory
- Defeat
- Final Victory
- Settings
- High Scores

Keep gameplay rules independent of presentation wherever practical so they can be tested without rendering the game.

Use data-driven configurations for characters, opponents, attacks, levels, difficulty, scoring, and special abilities.

### 17. AI agent implementation workflow

If subagents are available, use an orchestrator to coordinate the following roles:

| Agent | Responsibility |
|---|---|
| Orchestrator | Planning, coordination, integration |
| Gameplay Developer | Movement, combat, collision, abilities |
| Enemy AI Developer | Enemy behaviors and boss encounters |
| Art Director | Consistency of visual design |
| Asset Developer | Sprites, environments, effects |
| Audio Developer | Music and sound integration |
| UI Developer | Menus, HUD, mobile controls |
| QA Agent | Automated tests and gameplay validation |
| Design Reviewer | Visual quality and player experience |

The orchestrator must maintain a task board containing individually trackable tasks, dependencies, acceptance criteria, and completion status.

Use separate Git worktrees for parallel development when available.

Do not allow multiple agents to modify the same files simultaneously without coordination.

Every implementation task must be reviewed, tested, and integrated before being marked complete.

### 18. Implementation milestones

#### Phase 1 — Foundation

- Initialize project.
- Configure game engine.
- Establish responsive scaling.
- Implement scene management.
- Implement keyboard and mobile input.
- Establish testing infrastructure.
- Create asset loading system.

#### Phase 2 — Vertical slice

Create a fully playable version of Level 1.

Include:

- Erik.
- First opponent.
- Movement.
- Combat.
- Blocking.
- Health.
- Metal Meter.
- First special attack.
- Victory and defeat conditions.

Validate the gameplay before developing additional levels.

#### Phase 3 — Production artwork

- Establish final art style.
- Create Erik's complete sprite sheets.
- Create enemy sprite sheets.
- Create five arena backgrounds.
- Create UI graphics.
- Create combat particles and special effects.

#### Phase 4 — Complete gameplay

- Implement remaining bosses.
- Implement all special attacks.
- Implement difficulty settings.
- Implement scoring.
- Implement level progression.
- Implement achievements.

#### Phase 5 — Presentation

- Complete title screen.
- Add animated level introductions.
- Add victory celebrations.
- Add original music.
- Add sound effects.
- Add announcer audio where available.
- Complete ending sequence.

#### Phase 6 — Polish and testing

- Test desktop and mobile controls.
- Tune combat responsiveness.
- Balance every boss.
- Test performance.
- Eliminate placeholder artwork.
- Improve visual effects.
- Fix audio issues.
- Verify progression and saving.
- Complete accessibility settings.

#### Phase 7 — Release

- Generate production build.
- Verify deployment as a static website.
- Document development and deployment commands.
- Complete a final playthrough from beginning to end.

### 19. Automated testing

Implement automated tests covering:

- Damage calculations.
- Hit detection.
- Blocking.
- Combo sequences.
- Input buffering.
- Metal Meter calculations.
- Special attack activation.
- Enemy state transitions.
- Victory and defeat conditions.
- Level progression.
- Score calculation.
- Local storage persistence.
- Difficulty settings.
- Mobile input.

Use browser automation to verify that:

- The game loads without errors.
- Menus are functional.
- A new game can begin.
- A fight can be completed.
- Defeated players can retry.
- Levels advance correctly.
- Progression survives a browser refresh.
- Mobile controls remain within screen boundaries.
- Touch inputs do not accidentally scroll the webpage.
- The production build works without a backend.

Provide a development-only deterministic combat mode to make automated testing reliable. Ensure test controls are unavailable in production.

### 20. Definition of done

The game is not complete until:

- All five levels are playable.
- All five enemies have distinct combat behaviors.
- Erik resembles the supplied reference photograph.
- All special attacks function correctly.
- All screens have polished artwork.
- The entire game can be completed from start to finish.
- Desktop and mobile controls work reliably.
- Music and sound effects are implemented.
- Progression and high scores persist.
- No production placeholder assets remain.
- No broken buttons or unfinished menus remain.
- No server is required.
- The production build completes successfully.
- Automated tests pass.
- The game feels responsive, entertaining, and visually cohesive.

### 21. Final instructions to the AI agent

Do not stop after creating the project skeleton, a design document, or a basic gameplay prototype.

Implement the entire game.

Prioritize a working vertical slice before expanding the scope. Use iterative development, automated testing, gameplay validation, and visual review.

When visual assets cannot be generated directly, create a clearly documented asset-generation pipeline and track the remaining assets as incomplete work. Do not describe placeholder graphics as finished artwork.

Make reasonable implementation decisions independently. Ask questions only when a decision requires information or authorization that cannot reasonably be inferred.

The final product should feel like a personalized arcade game that Erik would be excited to show his friends.

Above all, make it metal.