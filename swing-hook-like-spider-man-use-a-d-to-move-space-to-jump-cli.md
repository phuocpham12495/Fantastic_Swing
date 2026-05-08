# Game Plan: Swing hook like spider man use: A/D to move, Space to jump, Click nearby hook to grasp hook, Can control move speed and high jump, generate 10 level, not lost momentum
_Generated 5/8/2026, 6:39:17 AM · model: gemini-2.5-flash_

## 1. Analysis
- **Genre**: Arcade (Grappling Hook Platformer)
- **Camera**: Side-scroll
- **Difficulty**: Beginner
- **Core loop**: Player swings from grapple points to traverse levels, maintaining momentum to reach the end.
- **Scope estimate**: ~2.5 week(s)
- **Suggested art style**: Clean 2D Vector Art or Simple Pixel Art

**Mechanics**
- Grappling Hook Swing
- Momentum-based Movement
- Platformer Jumping
- Level Progression

**Required systems**
- Player Controller (Keyboard/Mouse Input)
- Grappling Hook Physics
- Level Loading/Management
- Momentum Persistence
- Collision Detection
- UI (Level Count, Score/Time)

**Recommended tech stack**
- HTML5 Canvas
- Plain JavaScript (ES6+)
- Vite (for build tooling)
- Phaser 3 (Optional, for physics/scene management)

## 2. Beginner Scope Protection
- **Risk level**: safe
- **Beginner-safe rewrite**: A 2D side-scrolling platformer where the player controls a character that can grapple onto fixed points. Use A/D to move, Space to jump. Clicking near a grapple point attaches the player, allowing them to swing and build momentum. The goal is to reach the end of a series of pre-designed levels, maintaining momentum throughout. Includes basic movement speed and jump height controls.
- **1-week challenge**: A single-level endless runner with a grappling hook. Player automatically moves forward. Tap/click near grapple points to attach and swing. Goal is to survive as long as possible and achieve a high score based on distance traveled and swings performed. No explicit level generation or complex controls.

**Warnings**


**Keep**
- Grappling hook mechanic for swinging
- A/D for movement
- Space for jumping
- Click to grasp hook
- Basic momentum-based movement
- Platformer level traversal

**Cut**
- Generate 10 levels (reduced to a few pre-designed levels for the safe version, or a single level for the one-week challenge)
- Control move speed and high jump (simplified to fixed values)
- Generate levels (explicitly removed in favor of pre-designed or procedural for one-week)
- Momentum persistence across separate jumps/actions (ensured within a swing chain but not necessarily between major resets)

## 3. Game Design Document
### Overview
A 2D side-scrolling platformer focused on a unique grappling hook mechanic for traversal. Players swing through pre-designed levels, maintaining momentum to reach the end.

### Target audience
Beginner game developers looking to create a polished prototype with a fun, unique core mechanic. Players who enjoy physics-based platformers.

### Core gameplay loop
Player navigates through short, pre-designed levels by grappling onto fixed points. They swing to build and maintain momentum, using A/D to move horizontally and Space to jump. The objective is to reach the end of each level without falling or getting stuck, chaining swings together to maintain speed.

### Controls
| Input | Action |
| --- | --- |
| A Key | Move Left |
| D Key | Move Right |
| Space Bar | Jump |
| Mouse Click | Attach/Detach Grapple |

### Player actions
- Move Left/Right
- Jump
- Initiate Grapple
- Detach Grapple
- Swing using momentum





### UI flow
Title Screen → Level 1 → Level 2 → Level 3 → Game Over Screen

### Level structure
The game consists of 3 distinct, pre-designed levels. Each level presents a unique challenge focused on mastering the grappling hook mechanics and momentum. Levels are linear, with a clear start and end point.

### Win / lose
- **Win**: Successfully reach the end flag/goal of the final level.
- **Lose**: Fall off the screen, get stuck and unable to progress, or run out of a hypothetical time limit (if implemented, otherwise just falling/stuck).

### Art direction
Clean, minimalist 2D vector art or simple pixel art. Focus on clear visual feedback for grapple points, player state (grappling, swinging), and level boundaries. Bright, contrasting colors to make elements easily discernible.

### Audio direction
Upbeat, energetic electronic or chiptune music that complements the fast-paced swinging action. Satisfying sound effects for grappling, swinging, jumping, and reaching the goal. Minimalist soundscape to avoid distracting from gameplay.

## 4. Technical Design Document
**Architecture**: Entity-Component-System (ECS) Lite

An ECS-lite approach is suitable for this platformer. It allows for clear separation of concerns, making it easier to manage different aspects like player input, physics, grappling, and rendering as distinct systems that operate on entities (which are essentially data bags of components). This modularity is excellent for beginners and scales well as features are added. A full ECS might be overkill, hence 'lite', focusing on core systems interacting with entity data.

### Folder structure
```
/src
├── config/
│   └── index.js
├── entities/
│   ├── Player.js
│   └── GrapplePoint.js
├── systems/
│   ├── PhysicsSystem.js
│   ├── InputSystem.js
│   ├── RenderSystem.js
│   ├── GrappleSystem.js
│   └── CollisionSystem.js
├── utils/
│   └── GameMath.js
├── Game.js
└── main.js
```

### Modules
- **main.js** — Entry point for the game. Initializes the game engine, sets up the main loop, and starts the game. _(exports: initGame)_
- **Game.js** — Orchestrates the game state, manages systems, and updates the game loop. _(exports: Game)_
- **config/index.js** — Holds all game configuration constants like player speed, jump force, canvas dimensions, etc. _(exports: PLAYER_CONFIG, GAME_CONFIG)_
- **entities/Player.js** — Defines the player character, including its position, velocity, state (e.g., grappling, jumping), and rendering properties. _(exports: Player)_
- **entities/GrapplePoint.js** — Defines static grapple points in the level. _(exports: GrapplePoint)_
- **systems/InputSystem.js** — Handles all player input (keyboard and mouse) and translates it into game commands. _(exports: InputSystem)_
- **systems/PhysicsSystem.js** — Manages physics, including gravity, velocity, and acceleration, applying them to game entities. _(exports: PhysicsSystem)_
- **systems/GrappleSystem.js** — Handles the logic for the grappling hook, including attachment, swinging, and detachment. _(exports: GrappleSystem)_
- **systems/CollisionSystem.js** — Detects and resolves collisions between entities (player, platforms, grapple points). _(exports: CollisionSystem)_
- **systems/RenderSystem.js** — Handles all drawing operations to the HTML5 Canvas, rendering entities and game elements. _(exports: RenderSystem)_
- **utils/GameMath.js** — Provides utility functions for mathematical operations used in the game (e.g., vector math, distance calculations). _(exports: Vector2, distanceBetweenPoints)_

### State management
A centralized game state object within `Game.js` that holds all entities, game status, and level data. Systems read from and write to this state object.

### Event system
A simple pub/sub (publish/subscribe) pattern implemented using a global event bus or within `Game.js`. Systems can dispatch events (e.g., 'PLAYER_JUMPED', 'GRAPPLE_ATTACHED') and other systems can subscribe to these events to react accordingly.

### Game loop
A classic `requestAnimationFrame` loop. `main.js` calls `initGame` which sets up the loop in `Game.js`. Each frame: 1. Process Input (InputSystem). 2. Update Physics (PhysicsSystem). 3. Update Grapple Logic (GrappleSystem). 4. Detect Collisions (CollisionSystem). 5. Update Game State. 6. Render (RenderSystem). Delta time is used for consistent updates across different frame rates.

### Rendering
Direct 2D Canvas API drawing managed by `RenderSystem`. It clears the canvas each frame and iterates through entities, drawing them based on their properties (position, size, color/sprite). Camera logic (simple offset for side-scrolling) is handled here.

### Collision
AABB (Axis-Aligned Bounding Box) collision detection for broad phase, followed by more precise checks if needed. `CollisionSystem` iterates through relevant entities (e.g., player vs. platforms, player vs. grapple points) and applies appropriate responses (e.g., stopping movement, enabling grapple).

### Save system
Not applicable for this scope. If needed for high scores, `localStorage` could be used to store a single high score value.

### Scene management
A simple state machine for managing game states like 'MENU', 'PLAYING', 'GAME_OVER'. `Game.js` would manage the current active state and switch between them based on game events or conditions.

## 5. Testing Documentation
### QA checklist
- Verify player can move left (A) and right (D) smoothly.
- Verify player can jump (Space) and lands on platforms correctly.
- Verify clicking near a grapple point successfully attaches the hook.
- Verify player swings from the grapple point, gaining momentum.
- Verify releasing the mouse button detaches the hook and preserves momentum.
- Verify player can reach the end of the first level.
- Test all pre-designed levels to ensure they are completable.
- Check for any visual glitches or rendering artifacts.
- Ensure UI elements (score, level indicator) are displayed correctly and update as expected.
- Test player collision with level boundaries and obstacles.

### Gameplay test cases
| Test | Expected |
| --- | --- |
| Press 'A' repeatedly. | Player moves left smoothly at a consistent speed. |
| Press 'D' repeatedly. | Player moves right smoothly at a consistent speed. |
| Press 'Space' while on a platform. | Player jumps vertically with a predefined height and falls back down due to gravity. |
| Click on a grapple point while within range. | Player's sprite connects to the grapple point with a visual indicator. |
| While attached to a grapple point, swing the mouse left and right. | Player swings in an arc, gaining horizontal momentum. The arc follows physics, with velocity increasing near the bottom of the swing. |
| Release the mouse button while swinging. | Player detaches from the grapple point, flying off with their current momentum and angle. |
| Jump from a platform, then quickly click a grapple point. | Player attaches to the grapple point mid-air, and the swing mechanics engage. |
| Reach the end of a level by successful traversal. | A 'Level Complete' message appears, and the next level loads or a win screen is displayed. |
| Fall off a platform or miss a grapple point. | Player falls down. If they hit the bottom or an invalid area, the level should restart or prompt a restart. |
| Hold 'D' and press 'Space'. | Player moves right and jumps, performing a basic platformer jump with horizontal input. |

### Unit test ideas
- **PlayerController** — Test player horizontal movement (A/D keys) updates position correctly, accounting for delta time.
- **PlayerController** — Test player jump logic: verify vertical velocity is applied correctly on Space press, and gravity reduces it over time.
- **GrapplingHook** — Test hook attachment: verify clicking within range of a grapple point correctly sets the anchor and attaches the player.
- **GrapplingHook** — Test hook detachment: verify releasing the mouse button detaches the hook and applies appropriate outward velocity based on current swing angle and momentum.
- **MomentumManager** — Test momentum application: verify that swinging successfully increases player velocity in the direction of the swing.
- **MomentumManager** — Test momentum preservation: verify that when the hook detaches, the player's velocity (including momentum from swinging) is maintained and applied to their free movement/jump.
- **CollisionDetection** — Test collision with platforms: verify player stops falling when landing on a platform and can stand on it.
- **LevelManager** — Test level loading: verify that clicking 'next level' or reaching the end triggers the loading of the subsequent pre-designed level.

### Edge cases
- Rapidly clicking the mouse button near grapple points: Verify only one attachment occurs at a time, or behavior is graceful.
- Pressing A/D and Space simultaneously and repeatedly: Ensure movement and jump inputs don't conflict.
- Window resize during gameplay: Check if the canvas scales correctly and gameplay state is maintained.
- Tab out and back into the browser window: Verify the game pauses/resumes correctly without glitches.
- Extremely low FPS (simulated): Observe if player movement becomes jerky or inconsistent.
- Attaching to a grapple point immediately after detaching: Ensure no input lag or missed connection.
- Holding down mouse button indefinitely while near a grapple point: Verify player stays attached until released.
- Attempting to click on non-grapple point areas: Ensure no unintended interactions occur.

### Likely beginner bugs
- **Player movement speed is inconsistent across different devices.** — Missing delta time multiplication in the player movement update logic. Frame rate differences cause faster movement on higher FPS devices.
- **Player jumps significantly higher or lower than intended.** — Incorrect gravity application or jump force calculation, potentially not using delta time or having hardcoded values that don't scale.
- **Grapple hook attaches to the wrong point or doesn't attach at all.** — Inaccurate hit detection for grapple points (e.g., using bounding boxes that don't match visual or not checking distance correctly) or race conditions if multiple points are clicked rapidly.
- **Player gets 'stuck' to a grapple point and cannot detach.** — Mouse release event is not being caught or processed correctly, or the detachment logic fails to clear the player's 'attached' state.
- **Momentum from swinging is lost upon detachment.** — The velocity calculated during the swing is not being correctly transferred to the player's independent physics state upon releasing the grapple.
- **Player falls through platforms after landing.** — Collision detection is not precise enough, or the player's position update causes them to 'tunnel' through the platform in a single frame, especially at higher speeds or lower frame rates.
- **Game becomes unresponsive after tabbing out and back.** — The game loop continues to run while the tab is inactive, or the resume logic fails to reset input states or timers properly.

### Regression tests
- Verify that basic left/right movement and jumping still function as expected after any grapple hook or momentum logic changes.
- Ensure that the grapple hook consistently attaches and detaches, and that momentum is preserved after detachment, following any physics adjustments.
- Confirm that all pre-designed levels remain completable and that the level progression logic functions correctly.
- Test that rapid input (e.g., spamming jump or clicking) does not break the game state or cause unexpected behavior.
- Verify that the game resumes correctly after being backgrounded (tabbed out).

## 6. AI Coding Prompt Pack
### Claude
_Not generated yet — use **Generate** in the app’s Prompts tab._

### Cursor
_Not generated yet — use **Generate** in the app’s Prompts tab._

### Antigravity
_Not generated yet — use **Generate** in the app’s Prompts tab._

### Codex
_Not generated yet — use **Generate** in the app’s Prompts tab._

### Sequential build prompts
#### Step 1: Setup Project with Vite and Basic Scene

```
Set up a new JavaScript project using Vite. Create a `main.js` file and a basic `index.html`. The `main.js` should initialize a Phaser 3 game instance with a single scene, named `GameScene`. Ensure the game canvas is displayed in the HTML. No game objects yet, just the basic Phaser setup and scene. Export the `GameScene` class from a file named `GameScene.js`.
```

#### Step 2: Render Player Sprite and Basic Level Platform

```
In `GameScene.js`, load a simple square sprite for the player (e.g., a colored rectangle). Add this player sprite to the scene. Also, add a static rectangular platform to the scene that the player can stand on. Use `this.add.rectangle` for simplicity. Do not implement movement or physics yet. The player should just be visible and static on the platform. Ensure the scene's camera follows the player if it moves slightly, but it's okay if it's static for now.
```

#### Step 3: Implement Player Movement (Keyboard Input)

```
In `GameScene.js`, add keyboard input handling for the player. Use `this.input.keyboard.addKeys`. Implement movement using the 'A' and 'D' keys for left and right horizontal movement. Use delta time (`this.time.deltaTime`) for smooth, frame-rate independent movement. Define a player speed constant. The player should move horizontally when the keys are pressed. Do not implement jumping or grappling yet. Keep player movement confined horizontally.
```

#### Step 4: Implement Player Jumping Physics

```
In `GameScene.js`, integrate Phaser's arcade physics. Enable physics for the player and the platform. Implement jumping using the 'Space' bar. Apply an upward velocity to the player when 'Space' is pressed, but only if the player is grounded (on the platform). Define a jump force constant. Ensure the player is affected by gravity. The player should now be able to move left/right and jump.
```

#### Step 5: Grappling Hook Logic - Player Attachment

```
Create a new module `GrapplingHook.js`. This module should manage the grappling hook state and logic. In `GameScene.js`, add a `GrapplingHook` instance. Implement mouse click detection. When the player clicks, cast a ray or check for the nearest clickable grapple point (implement simple invisible grapple point objects in the scene). If a grapple point is within a certain range, attach the player to it. Store the grapple point's position and the current player position. Do not implement swinging yet, just the attachment logic.
```

#### Step 6: Grappling Hook Logic - Swinging and Momentum

```
In `GrapplingHook.js` and `GameScene.js`, implement the swinging mechanic. When attached, calculate the rope length. Use physics to simulate the swing arc. Apply forces to the player based on the rope constraint and gravity, allowing them to build momentum. Use delta time for physics updates. Allow the player to detach by releasing the mouse button or pressing a key (e.g., 'S'). Ensure momentum is somewhat conserved upon detachment.
```

#### Step 7: Collision Detection and Level Boundaries

```
In `GameScene.js`, use Phaser's arcade physics overlap or collide functions to detect collisions between the player and the platform(s). Ensure the player doesn't fall through the floor. Add basic level boundaries (left/right walls, invisible) to prevent the player from going off-screen horizontally. If the player collides with a wall, stop their horizontal movement in that direction.
```

#### Step 8: Basic Scene Management and Level Goal

```
Create a `SceneManager.js` module. This module will be responsible for loading and switching between different game scenes or levels. For now, it should manage a single 'goal' object in `GameScene.js`. When the player collides with the goal object, trigger a simple 'Level Complete' message (e.g., using `console.log` or a basic alert). The `SceneManager` should be initialized in `main.js` and passed to `GameScene` or accessed globally (though prefer passing).
```

#### Step 9: UI - Score/Timer Display

```
In `GameScene.js`, add a simple UI text element to display a timer or score. The timer should start when the level begins and increase over time. The score could increase based on time survived or swings performed. Update this text element every frame or at a set interval. Use `this.add.text` for the UI. Keep it simple for now, no complex scoring logic.
```

#### Step 10: Refactor and Clean Up Code

```
Review all implemented code (`main.js`, `GameScene.js`, `GrapplingHook.js`, `SceneManager.js`). Ensure modularity, ES6 syntax, and no global variables (except perhaps for configuration constants). Add comments where necessary. Check for delta-time usage in all movement and physics updates. Ensure clear separation of concerns between modules. Organize imports and exports cleanly.
```

## 7. Phased Build Plan
### Phase 1: Project Setup and Basic Rendering (~4h)

Establish the foundational project structure and ensure the game window and core visual elements can be rendered. This provides immediate visual feedback and a base for further development.

- Vite project initialized
- Basic HTML/CSS structure
- Canvas element integrated
- Static background and ground rendered
- Player character sprite displayed in a fixed position

### Phase 2: Player Movement (~6h)

Integrate player input and create the fundamental movement mechanics. This makes the player character interactive and controllable within the game world.

- Implement A/D key listeners for horizontal movement
- Implement Space key listener for jumping
- Basic character sprite animation (e.g., idle, run)
- Player character moves left/right and jumps

### Phase 3: Grappling Hook - Attachment and Swining (~8h)

Introduce the core grappling hook mechanic. Players should be able to attach to points and experience a rudimentary swing, laying the groundwork for momentum-based gameplay.

- Implement mouse click listener
- Detect clicks near designated grapple points
- Visual indication of grapple point connection
- Player character attaches to grapple point
- Basic swinging motion physics

### Phase 4: Momentum and Level Collision (~8h)

Connect the grappling hook's momentum to tangible movement and introduce basic collision with the environment. This ensures the player interacts realistically with the level geometry.

- Refine swinging physics to build momentum
- Implement ground collision detection
- Player lands on platforms/ground after swinging/jumping
- Player can move horizontally while grounded

### Phase 5: Level Design and Goal (~6h)

Define a complete gameplay loop within a single, static level. This allows for testing the core mechanics from start to finish and provides a clear objective for the player.

- Create a simple, single pre-designed level
- Define start and end points for the level
- Implement level completion detection
- Player reaches the end of the level

### Phase 6: Basic UI and Scoring (~4h)

Add essential user interface elements to provide feedback to the player about their progress and game state. This enhances the player experience beyond just raw gameplay.

- Display current score (e.g., distance traveled, swings used)
- Display level number (if multiple levels were planned, otherwise just 'Level 1')
- Simple 'Level Complete' or 'Game Over' message

### Phase 7: Juice and Polish (~5h)

Enhance the feel and presentation of the game. These elements, often referred to as 'juice', significantly improve player satisfaction and make the game feel more complete and professional.

- Add particle effects (e.g., dust on landing, swing trail)
- Implement sound effects (jump, swing attach, land)
- Camera follow (if needed for level design)
- Visual polish on sprites and backgrounds

## 8. Visual Gameplay Loop
```mermaid
flowchart LR
  playerMove["Move & Jump"]
  grappleAttempt["Grapple"]
  swingMomentum["Swing & Gain Momentum"]
  releaseGrapple["Release Grapple"]
  landOnPlatform["Land Safely"]
  reachLevelEnd["Reach End"]
  playerMove -->|"seek grapple point"| grappleAttempt
  playerMove -->|"land after jump"| landOnPlatform
  grappleAttempt -->|"hook attached"| swingMomentum
  swingMomentum -->|"ready to launch"| releaseGrapple
  releaseGrapple -->|"in air"| landOnPlatform
  landOnPlatform -->|"next move"| playerMove
  landOnPlatform -->|"near grapple point"| grappleAttempt
  reachLevelEnd -->|"start next level"| playerMove
```

**Steps**
- **Move & Jump** — Player uses A/D to move and Space to jump across platforms.
- **Grapple** — Player clicks near a grapple point to attach their hook.
- **Swing & Gain Momentum** — Player swings from the grapple point, building speed and momentum.
- **Release Grapple** — Player releases the grapple to launch themselves forward.
- **Land Safely** — Player lands on a new platform, ready for the next action.
- **Reach End** — Player successfully reaches the designated end of the level.

**Missing mechanics**
- Fail state (falling off screen, hitting obstacle)
- Reset mechanism after failure
- Variable jump height/force
- Environmental hazards or enemies
- Scorekeeping or objective tracking beyond level completion

**Balancing notes**
- Ensure grapple points are spaced to encourage momentum building, not just simple jumps.
- Make grapple attachment forgiving but not overly easy.
- Provide clear visual feedback for momentum gain and grapple attachment/release.
- A quick 'try again' on failure is crucial for beginner flow.

## 9. Architecture Comparison
### Scene + component (fit 4.5/5)

**Pros**
- Clearly separates game states (e.g., main menu, gameplay, game over) and responsibilities within gameplay (e.g., player, grapple, level elements).
- Scales well for adding more features or levels.
- Good for visual organization and debugging.

**Cons**
- Can lead to boilerplate code if not managed carefully.
- Requires a clear understanding of how components communicate.

**When to pick**: When you need to manage distinct game states and organize discrete game entities with their own behaviors.

### Event-driven (fit 4/5)

**Pros**
- Decouples systems, making it easier to modify or extend one part without affecting others.
- Excellent for handling player input and interactions between game elements (e.g., player attaches to grapple).
- Promotes modularity and testability.

**Cons**
- Can be harder to trace the flow of logic if events become too numerous or complex.
- Requires a robust event bus or manager.

**When to pick**: When different game systems need to communicate indirectly and asynchronously, especially for handling player actions and reactions.

### Object pool + game loop (fit 3.5/5)

**Pros**
- Optimizes performance by reusing objects (e.g., potential for many grapple points or effects), reducing garbage collection.
- The core game loop is fundamental and well-understood for game development.
- Directly manages game state updates.

**Cons**
- Can be less intuitive for beginners compared to more abstract patterns.
- Object pooling is most beneficial for frequently created/destroyed objects, which might not be the primary bottleneck here.
- Doesn't inherently provide structure for complex game states or entity interactions.

**When to pick**: When performance optimization for frequently created/destroyed objects is a primary concern, and a direct game loop update is desired.

### ECS-lite (fit 3/5)

**Pros**
- Separates data (components) from behavior (systems), leading to flexible and reusable code.
- Can be very efficient for games with many similar entities.
- Good for managing complex interactions between different types of game objects.

**Cons**
- Steeper learning curve for beginners.
- Might be overkill for a game with a relatively small number of distinct entity types.
- Requires careful design of components and systems.

**When to pick**: For games with many entities that share common data structures but have diverse behaviors, promoting data-driven logic and high reusability.

**Final recommendation**
The 'Scene + component' pattern is the most suitable for this grappling hook platformer scope. It naturally aligns with the game's structure, allowing for clear separation between different game states (like the main gameplay loop) and the individual entities within those states (the player, grapple points, platforms). This modularity makes it easier for a beginner to manage the complexity of the player's character controller, the grappling physics, and level elements independently. While an 'Event-driven' approach is also beneficial for handling interactions, 'Scene + component' provides a more foundational organizational structure for this type of game, making it more manageable and scalable for a solo beginner developer.

## 10. Difficulty Curve
| Phase | Label | Enemy | Power | Reward | Frustration |
| --- | --- | --- | --- | --- | --- |
| 1 | Tutorial | 1 | 2 | 3 | 1 |
| 2 | Early Game | 3 | 3 | 4 | 3 |
| 3 | Mid Game | 5 | 4 | 5 | 5 |
| 4 | Late Game | 7 | 5 | 6 | 7 |
| 5 | Boss Encounter | 8 | 6 | 7 | 8 |
| 6 | Endgame Challenge | 9 | 7 | 7 | 9 |

**Pacing issues**
- Phase 4: Enemy difficulty (7) significantly outpaces player power (5), leading to a high frustration risk.
- Phase 5: Boss difficulty (8) and player power (6) still have a noticeable gap, and reward rate (7) doesn't fully compensate for the increased challenge.
- Phase 6: A sharp spike in enemy difficulty (9) with only a moderate increase in player power (7) and stagnant reward rate (7) creates a significant frustration spike.

**Recommendations**
- Introduce a simple upgrade system (e.g., slightly increased grapple range or swing speed) after Phase 2 to help player power keep pace.
- For the Boss Encounter (Phase 5), consider a slightly lower enemy difficulty (7) or a more significant player power boost (7) to smooth the transition.
- In the Endgame Challenge (Phase 6), ensure there's a clear reward or mechanic that allows the player to feel more capable, such as a temporary power-up or a more generous reward rate (8). Alternatively, slightly reduce enemy difficulty (8) to match the player's progression.
- Re-evaluate grapple point placement in later levels to ensure they support the intended momentum-based challenges without being unfairly punishing.

## 11. Teach-While-Building Lessons
### PlayerInputController

**Why it exists**: Games need to respond to player actions like pressing keys or clicking the mouse. This system translates those raw inputs into game commands (like 'move left', 'jump', 'fire'). Without it, your character is just a puppet.

**Simplified explanation**: Think of this like a translator. Your keyboard/mouse sends signals (like 'key A pressed'). This system listens to those signals and translates them into meaningful instructions for the game, like 'Player wants to move left'. It keeps track of what buttons are currently being held down.

**Common mistakes**
- Treating input as a one-time event instead of a continuous state (e.g., player holds 'A' but only moves once).
- Mixing input handling directly into game logic instead of separating it.
- Not handling different input types (keyboard, mouse, touch) consistently.

**Alternatives**
- Direct event listeners (e.g., `document.addEventListener('keydown', ...)`): Good for simple games, but can get messy with many inputs.
- Input manager class: A dedicated object that centralizes all input detection and provides a clean interface for other game systems to query input state.
- Game framework input handling (e.g., Phaser's Input Manager): Built-in solutions that often handle cross-platform input and provide helpful abstractions.

### PlayerMovement

**Why it exists**: Players expect characters to move realistically and predictably. This system defines *how* the player character moves in response to input and physics, handling things like acceleration, deceleration, and friction.

**Simplified explanation**: This is the character's 'engine'. It takes the 'move left' or 'jump' commands from the Input Controller and applies them to the character's speed and direction. It also handles natural forces like gravity pulling the character down and friction slowing them when not accelerating.

**Common mistakes**
- Using fixed pixel increments for movement instead of velocity and delta time, leading to jerky or frame-rate dependent motion.
- Ignoring gravity or terminal velocity, making jumps feel floaty or unrealistic.
- Confusing movement input (what the player *wants*) with actual velocity (what the character *is doing*).

**Alternatives**
- Direct velocity manipulation: Setting `player.x += speed * deltaTime` directly. Simple but less realistic.
- Physics-based movement: Using forces (like applying a constant force for acceleration, a counter-force for braking, and gravity) to move the character. More complex but yields more realistic results.
- State machine for movement: Different states like 'idle', 'running', 'jumping', 'swinging', each with its own movement logic.

### GrapplingHook

**Why it exists**: The core mechanic needs a dedicated system to manage its unique behavior: attaching to points, swinging, and detaching. This isolates complexity and makes it easier to debug and refine.

**Simplified explanation**: This system controls the rope! When you click near a grapple point, it 'attaches' your character to that point with an invisible (or visible!) rope. While attached, your movement is dictated by swinging around that point, like a pendulum, using momentum you build up.

**Common mistakes**
- Making the grapple line a visual-only element without affecting physics.
- Not handling player input correctly while grappling (e.g., trying to move normally instead of swinging).
- Poor collision detection between the player and grapple points, or with the environment while swinging.

**Alternatives**
- Simple spring joint: Attaches the player to the point with a spring, allowing for some stretch and bounce.
- Velocity-based swing: Calculates the player's swing trajectory based on their current velocity and the grapple point's position, applying forces to simulate the swing.
- Distance-based constraint: Simply limits the player's maximum distance from the grapple point, forcing a swinging motion.

### Momentum

**Why it exists**: Games often feel more dynamic and fun when actions have consequences that carry over. Momentum ensures that speed and direction gained from one action (like swinging) influence the next, creating satisfying flow.

**Simplified explanation**: Momentum is like inertia – an object in motion wants to stay in motion! This system ensures that when you swing really fast, you keep that speed for your next jump or swing. It's what makes the game feel fluid and powerful, rather than sluggish and disconnected.

**Common mistakes**
- Resetting velocity to zero too often or at the wrong times (e.g., on landing, or between swings).
- Not applying momentum correctly during swings, making them feel weak or disconnected.
- Ignoring air resistance or other factors that naturally slow things down over time.

**Alternatives**
- Direct velocity preservation: Simply don't reset the player's velocity when a certain action ends, letting it carry over.
- Acceleration/deceleration curves: Applying gradual changes to velocity rather than instant jumps, making momentum feel more natural.
- State-specific momentum handling: Different game states (e.g., grounded, airborne, swinging) might have different rules for how momentum is preserved or lost.

### CollisionDetection

**Why it exists**: For the game world to feel real, objects need to interact. Collision detection determines when two objects (like the player and a platform, or the player and a wall) touch, and triggers appropriate responses (like stopping movement or losing health).

**Simplified explanation**: This is the game's 'sense of touch'. It checks if your character is bumping into walls, floors, ceilings, or other objects. When a bump is detected, it tells the relevant systems (like Player Movement) to react, like stopping you from walking through a wall.

**Common mistakes**
- Using inaccurate or overly simple collision shapes (e.g., circles for square characters).
- Performance issues from checking every object against every other object (O(n^2) complexity).
- Collision tunneling: Fast-moving objects passing through thin walls because they didn't overlap on a single frame.

**Alternatives**
- Axis-Aligned Bounding Boxes (AABB): Simple rectangles aligned with the screen axes. Fast to check but can be inaccurate for rotated objects.
- Circle Collision: Using circles for collision. Simple and good for round objects, but less so for rectangular ones.
- Separating Axis Theorem (SAT): A more robust method for detecting collisions between polygons (like rectangles) that can be rotated. More accurate but computationally more expensive.
- Physics engine collision: Using a built-in physics engine (like those in Phaser or Box2D) which handles collision detection and response automatically.

### LevelManager

**Why it exists**: Games need structure and progression. This system is responsible for loading the game's environments, placing platforms, enemies, and collectibles, and transitioning between different stages or levels.

**Simplified explanation**: This is the 'stage manager'. It knows how to load the level data (like where the platforms are, where the grapple points are) and set up the game world accordingly. When you finish a level, it loads the next one.

**Common mistakes**
- Hardcoding level data directly into the game code, making it difficult to add or change levels.
- Loading all level data at once, consuming too much memory for large games.
- Not properly resetting level state when restarting or transitioning.

**Alternatives**
- Tilemaps: Using a grid-based system (like Tiled Map Editor) to define levels. Efficient and easy for designers to use.
- Object lists: Defining levels as a collection of placed objects (platforms, enemies, grapple points) with specific coordinates.
- Procedural generation: Using algorithms to create levels on the fly. Offers infinite replayability but is complex to implement well.

### GameStateMachine

**Why it exists**: Games often have distinct phases (like 'playing', 'paused', 'game over', 'main menu'). A state machine manages these different modes, ensuring the correct logic and UI are active at the right time and preventing conflicting actions.

**Simplified explanation**: Think of this as the game's director. It decides if the game is currently in the 'playing' state, 'paused' state, or 'game over' state. It makes sure only the right things happen in each state – you can't swing the grapple when the game is paused!

**Common mistakes**
- Using simple boolean flags (e.g., `isGameOver = true`) instead of a proper state machine, leading to complex conditional logic.
- Allowing transitions between incompatible states (e.g., pausing during a game over screen).
- Not properly cleaning up resources when exiting a state (e.g., leaving listeners active).

**Alternatives**
- Simple conditional logic (if/else chains): Okay for very simple games, but quickly becomes unmanageable.
- Enum-based states: Using an enum or constants to represent states and switching logic based on the current state value.
- State pattern (Object-Oriented): Each state is an object with methods (like `update()`, `render()`) that are called by a context object. Very clean and extensible.

## 12. Anti-Spaghetti Code Checker
### God object

**Why dangerous**: A single object handles too many responsibilities, making it hard to understand, test, and maintain. Changes to one part can have unintended consequences elsewhere.

**In this game**: The main 'Game' object or a 'Player' object managing input, physics, animation, collision, UI updates, and level state, instead of delegating these to smaller, focused modules or classes.

**Refactor**: Break down large objects into smaller, single-responsibility classes (e.g., PlayerInputHandler, PlayerPhysics, PlayerAnimator, CollisionManager, UIManager).

### Massive update()

**Why dangerous**: A single update loop or function contains too much logic, leading to performance issues and code that's difficult to debug. It often indicates a God object.

**In this game**: The main game loop's update function calling separate functions for player movement, grapple physics, enemy AI, collision checks, and UI rendering, all within one large method.

**Refactor**: Organize game logic into systems that update independently or are called by a central, but thin, game loop orchestrator. Each system should have a focused task (e.g., 'PhysicsSystem.update(deltaTime)', 'InputSystem.update()').

### Hidden global state

**Why dangerous**: Global variables can be modified from anywhere, leading to unpredictable behavior and making it hard to track down bugs. It breaks encapsulation.

**In this game**: Using global variables for player position, grapple state, or score, which are then modified by different systems without clear ownership or tracking. For example, a global 'isGrappling' flag that gets set by the mouse handler and read by the physics system.

**Refactor**: Encapsulate state within specific objects or classes. Pass necessary state as arguments or use a dedicated state management pattern (e.g., a game state object passed between systems).

### Magic numbers

**Why dangerous**: Using literal numbers in code without explanation makes it hard to understand the intent and difficult to modify. Changes require finding and updating scattered values.

**In this game**: Hardcoding values like '300' for player jump height, '0.8' for grapple damping, or '150' for player movement speed directly in the code where they are used.

**Refactor**: Define constants for all significant numerical values at the top of their respective files or in a dedicated constants file (e.g., `const PLAYER_JUMP_FORCE = 300;`, `const GRAPPLE_DAMPING = 0.8;`).

### Tightly-coupled scenes

**Why dangerous**: Scenes or game states depend directly on the internal details of other scenes, making it difficult to swap them out, reuse them, or modify them independently.

**In this game**: The 'Level 1' scene directly calling methods or accessing properties of the 'PlayerController' object that are specific to its internal implementation, rather than interacting through a defined interface or events.

**Refactor**: Use an event-driven architecture or a scene manager that transitions between scenes via clear signals. Scenes should communicate through events or a shared, minimal state manager, not direct method calls to each other's internals.

### Render+logic mixed

**Why dangerous**: Mixing rendering code (how something looks) with game logic (how something behaves) makes the code harder to maintain, test, and optimize. Rendering might become a bottleneck.

**In this game**: The Player class's `update()` method not only calculates new positions and velocities but also directly draws the player sprite onto the canvas using canvas API calls.

**Refactor**: Separate rendering from game logic. Game logic updates the state (position, velocity, etc.) in an `update(deltaTime)` method, and a separate `render(context)` method uses that state to draw the object.

**Project rules**
- One responsibility per class/module.
- Use delta time for all time-based calculations (movement, timers).
- Prefer composition over inheritance.
- Avoid global variables; use dependency injection or state objects.
- Write tests for core mechanics.
- Keep the game loop simple; delegate complex updates to systems.
- Use constants for all configuration values.

## 13. QA Simulation + Chaos Testing
### QA simulation scenarios
- "I spammed the jump button right after attaching to a grapple point."
  - **Expected failure**: The player character might detach unexpectedly, get stuck in an animation loop, or perform an unintended jump before the grapple swing begins.
  - **Fix**: Implement a short cooldown or state check after attaching to a grapple point to prevent immediate jump input from interfering with the grapple attach logic.
- "I held down the movement keys (A and D) while swinging on the grapple hook."
  - **Expected failure**: The player's horizontal movement input might override or conflict with the grapple swing's physics, leading to jerky movement, loss of momentum, or the player getting stuck.
  - **Fix**: Disable horizontal movement input (A/D keys) while the player is actively grappling and swinging. Re-enable it only when the player detaches or lands on a platform.
- "I clicked repeatedly near a grapple point just as I was about to miss it."
  - **Expected failure**: The grapple logic might become confused, attempting to attach to a point that is no longer within range, potentially causing the player to enter a falling state unexpectedly or enter a brief ungraceful animation.
  - **Fix**: Ensure that the grapple attachment check is only performed once per click and only if the cursor is within a valid range of a grapple point. Add a small grace period if needed, but prevent rapid re-checks that could lead to race conditions.
- "I jumped and then immediately tried to grapple to a point, but missed."
  - **Expected failure**: The player might enter a state where they are neither jumping nor grappling correctly, potentially falling through the level or getting stuck in a mid-air, no-input state.
  - **Fix**: Ensure that the jump state is properly reset or managed when a grapple attempt is made and fails. The player should transition smoothly back into a falling state if the grapple fails.
- "I repeatedly toggled between moving left (A) and right (D) very quickly while on a platform."
  - **Expected failure**: The player might stutter or not move at all due to input queuing or state-flipping issues, or exhibit erratic small movements instead of a smooth transition.
  - **Fix**: Normalize input by only processing the latest directional input when multiple directional inputs are pressed in quick succession. Ensure the player controller correctly handles rapid direction changes.

### Chaos scenarios
- **Rapid Grapple Spam** — abuse: Clicking repeatedly on grapple points as fast as possible, whether in range or not.
  - **Predicted break**: The grappling hook system could enter an invalid state, leading to physics errors, player clipping through geometry, or the player becoming uncontrollably attached/detached.
  - **Mitigation**: Implement a small delay between grapple attempts or a check to ensure the player is not already grappling. Prevent rapid state changes within the grapple component.
- **FPS Drop during Swing** — abuse: Simulate a significant FPS drop (e.g., using browser dev tools) while the player is in mid-grapple swing.
  - **Predicted break**: The momentum-based physics could become erratic, causing the player to lose intended trajectory, move too fast or too slow, or detach unexpectedly due to inaccurate position updates.
  - **Mitigation**: Use delta-time (dt) for all physics calculations (movement, swing velocity) to ensure physics are frame-rate independent. This makes the simulation more stable under varying FPS.
- **Window Resize during Swing** — abuse: Rapidly resize the browser window horizontally and vertically while the player is swinging.
  - **Predicted break**: The camera's aspect ratio or viewport calculations might glitch, causing rendering artifacts, incorrect collision detection with screen edges, or the grapple swing to behave erratically if related to screen-space calculations.
  - **Mitigation**: Ensure that all game logic, especially physics and collision, operates in world coordinates and is not directly tied to screen dimensions or aspect ratios. Re-calculate relevant viewport data only on significant resize events, not continuously.
- **Tab Blur/Focus Spam** — abuse: Quickly alt-tabbing out of and back into the game window multiple times.
  - **Predicted break**: The game's update loop might pause and resume incorrectly, leading to incorrect delta-time calculations upon return, jerky movement, or input states getting stuck (e.g., player continues moving after focus is lost).
  - **Mitigation**: Properly handle browser focus events. When the tab loses focus, pause game updates and input processing. When focus is regained, reset or correctly initialize the delta-time accumulator to prevent jump-ahead physics.
- **Hold All Movement/Jump Keys** — abuse: Press and hold down A, D, and Spacebar simultaneously and continuously.
  - **Predicted break**: The player controller might enter an undefined state, prioritizing one input over others inconsistently, leading to the player either not moving, jumping erratically, or getting stuck.
  - **Mitigation**: Implement clear input priority rules. For example, prioritize grapple > jump > movement. Ensure that if jump and movement are held, jump is executed first, and movement is applied only when the player is grounded or after a jump/grapple ends.

## 14. Browser Compatibility
| Feature | Chrome | Firefox | Edge | Mobile | Notes |
| --- | --- | --- | --- | --- | --- |
| Keyboard input | full | full | full | partial | Essential for A/D movement and Space jump; mobile needs on-screen controls. |
| Touch input | full | full | full | full | Crucial for mobile players to interact with grapple points and on-screen buttons. |
| Fullscreen API | full | full | full | full | Enhances immersion, especially on mobile; requires user gesture to activate. |
| Audio autoplay | none | none | none | none | Background music/SFX will require user interaction to start. |
| Web Audio API | full | full | full | full | Necessary for sound effects (grapple, swing, jump); use for music too. |
| localStorage | full | full | full | full | Ideal for saving high scores or level progress if extended. |
| requestAnimationFrame timing | full | full | full | full | Standard for smooth animation loops; use delta time for consistent physics. |
| Canvas rendering | full | full | full | full | The primary rendering surface for the game visuals. |

**Gotchas**
- **All mobile browsers** — Audio (music/SFX) often requires a user gesture to initiate playback.
  - **Mitigation**: Wrap all audio.play() calls within a user-triggered event handler (e.g., a 'Start Game' button click).
- **All browsers (desktop & mobile)** — Fullscreen API requests require a direct user interaction.
  - **Mitigation**: Trigger fullscreen mode only after a user clicks a 'Fullscreen' button or similar.
- **iOS Safari** — Touch events can sometimes be delayed or not fire consistently.
  - **Mitigation**: Implement a small buffer or tolerance for touch input, and test thoroughly on actual devices.
- **Firefox** — Historically, Web Audio API context creation could be tied to user gestures.
  - **Mitigation**: Ensure Web Audio API context is created or resumed only after user interaction.
- **Mobile browsers** — Limited screen real estate for on-screen controls (jump, grapple, fullscreen).
  - **Mitigation**: Design clear, appropriately sized, and well-placed on-screen buttons. Consider a minimal UI for the core gameplay.
