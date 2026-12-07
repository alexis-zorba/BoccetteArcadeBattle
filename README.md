Boccette & Matamà - Arcade Battle" is an arcade-style game based on the traditional Italian game of boccette. Developed using HTML5, CSS3, and JavaScript with the p5.js library, this game offers a fun and engaging experience for two players. The game simulates the physics of balls on a billiard table, including collisions, friction, and a central castle. With simple yet appealing graphics and intuitive controls, "Boccette & Matamà" is a modern tribute to a classic tabletop game. You can enjoy it here: https://boccettearcadebattle.netlify.app/

Features

Arcade-style graphics using HTML5 Canvas and p5.js 
Realistic physics for ball collisions and movement
Local two-player mode and a red AI opponent with three adjustable aiming-error levels
Portrait touch layout, board rotation and fullscreen play
Customizable table (dimensions and friction)
Scoring and turn-based system
Visual effects such as predicted ball trajectory

Technologies Used

HTML5
CSS3
JavaScript
p5.js for graphics and animation

Installation

Open the index.html file in a modern web browser.

How to Play

Configure the table dimensions and friction coefficient (optional).
Choose the red AI opponent or two local players, then start the match.
Click on your colored ball to initiate the shot.
Move the mouse to adjust the direction and power of the shot.
Click again to execute the shot.
Launch from the near half. For a direct hit, the entire opposing ball must be beyond the middle line. A far short-cushion return can reach a ball in the near half. An illegal hit restores both balls, scores zero and passes the turn.

Send the opposing ball into the pins: outer pins score 2 each and the center scores 5 alone or 4 with other pins. If your ball knocks down any standing pin, all points go to the opponent. A far short-cushion shot before contact (directly or via the long cushions) adds 1 per pin. The scoreboard adds the actual pin values; the winner of the scoring shot opens the next round.

Customization
You can modify various game parameters, including:
Table dimensions
Friction coefficient
Number of rounds
Visual appearance (by modifying the CSS)

Code Structure

index.html: HTML structure of the game
arcade.css: Responsive table and controls
arcade-ai.js: Candidate shots simulated with the same physics as the match
arcade-score.js: Shared shot legality, pin contacts and scoring

Main Components

Ball: Class for managing balls
Castle: Class for the central castle
setup(): Game initialization
draw(): Main game loop
handleShotEnd(): Handling the end of each shot
checkCollision(): Collision detection and handling
